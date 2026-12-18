import fs from 'node:fs';
import path from 'node:path';

export type StorageMode = 'local' | 'github';

export function getStorageMode(): StorageMode {
  return process.env.CONTENT_STORAGE === 'github' ? 'github' : 'local';
}

export function contentFilePath(fileName: string): string {
  return path.join(/*turbopackIgnore: true*/ process.cwd(), 'data', 'content', fileName);
}

export function readJsonFileSync<T>(fileName: string, fallback: T): T {
  try {
    const raw = fs.readFileSync(contentFilePath(fileName), 'utf8');
    return JSON.parse(raw) as T;
  } catch (error) {
    console.error(`[content] Не удалось прочитать ${fileName}:`, error);
    return fallback;
  }
}

export function writeJsonFileSync(fileName: string, data: unknown): void {
  const fullPath = contentFilePath(fileName);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

type GitHubConfig = {
  token: string;
  repo: string;
  branch: string;
};

function getGitHubConfig(): GitHubConfig {
  const token = process.env.GITHUB_TOKEN || '';
  const repo = process.env.GITHUB_REPO || 'Mforever/blesklab-next';
  const branch = process.env.GITHUB_BRANCH || 'main';
  if (!token) {
    throw new Error('GITHUB_TOKEN не задан (нужен для CONTENT_STORAGE=github)');
  }
  return { token, repo, branch };
}

async function githubRequest(
  config: GitHubConfig,
  method: string,
  remotePath: string,
  body?: unknown,
  query?: Record<string, string>
): Promise<Response> {
  const encodedPath = remotePath.split('/').map(encodeURIComponent).join('/');
  const search = query ? new URLSearchParams(query).toString() : '';
  const url = `https://api.github.com/repos/${config.repo}/contents/${encodedPath}${search ? `?${search}` : ''}`;
  return fetch(url, {
    method,
    headers: {
      Authorization: `Bearer ${config.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
      'User-Agent': 'blesklab-admin',
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store',
  });
}

async function githubGetSha(config: GitHubConfig, remotePath: string): Promise<string | undefined> {
  const response = await githubRequest(
    config,
    'GET',
    remotePath,
    undefined,
    { ref: config.branch }
  );
  if (response.status === 404) return undefined;
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`GitHub GET ${remotePath}: ${response.status} ${text.slice(0, 300)}`);
  }
  const data = (await response.json()) as { sha?: string };
  return data.sha;
}

async function githubPutFile(
  remotePath: string,
  base64Content: string,
  message: string
): Promise<void> {
  const config = getGitHubConfig();
  for (let attempt = 0; attempt < 2; attempt++) {
    const sha = await githubGetSha(config, remotePath);
    const response = await githubRequest(config, 'PUT', remotePath, {
      message,
      content: base64Content,
      branch: config.branch,
      ...(sha ? { sha } : {}),
    });
    if (response.ok) return;
    if (response.status === 409 || response.status === 422) continue;
    const text = await response.text();
    throw new Error(`GitHub PUT ${remotePath}: ${response.status} ${text.slice(0, 300)}`);
  }
  throw new Error(`GitHub PUT ${remotePath}: не удалось обновить после повтора`);
}

export async function saveContentFile(
  fileName: string,
  data: unknown,
  message: string
): Promise<void> {
  const json = JSON.stringify(data, null, 2) + '\n';
  if (getStorageMode() === 'github') {
    const remotePath = `data/content/${fileName}`;
    await githubPutFile(remotePath, Buffer.from(json, 'utf8').toString('base64'), message);
  }
  // Локальная копия нужна для чтения админкой и предпросмотра до/после деплоя
  writeJsonFileSync(fileName, data);
}

export function validateMediaPath(publicPath: string): string {
  const normalized = publicPath.replace(/\\/g, '/');
  if (!normalized.startsWith('public/images/') || normalized.includes('..')) {
    throw new Error('Недопустимый путь для медиафайла');
  }
  return normalized;
}

export async function saveMediaFile(
  publicPath: string,
  buffer: Buffer,
  message: string
): Promise<string> {
  const normalized = validateMediaPath(publicPath);
  const urlPath = '/' + normalized.replace(/^public\//, '');

  if (getStorageMode() === 'github') {
    await githubPutFile(
      normalized,
      buffer.toString('base64'),
      message
    );
  }

  const localPath = path.join(/*turbopackIgnore: true*/ process.cwd(), normalized);
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, buffer);

  return urlPath;
}

export async function triggerDeploy(): Promise<{ triggered: boolean; message: string }> {
  if (getStorageMode() !== 'github') {
    return { triggered: false, message: 'Локальный режим: изменения уже сохранены в файлах' };
  }

  const webhookUrl = process.env.DEPLOY_WEBHOOK_URL || '';
  const webhookSecret = process.env.DEPLOY_SECRET || '';
  if (webhookUrl) {
    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-deploy-secret': webhookSecret,
        },
        body: JSON.stringify({ source: 'admin' }),
        cache: 'no-store',
      });
      return {
        triggered: response.ok,
        message: response.ok
          ? 'Деплой запущен'
          : `Деплой-хук вернул ошибку ${response.status}`,
      };
    } catch (error) {
      return {
        triggered: false,
        message: `Не удалось вызвать деплой-хук: ${(error as Error).message}`,
      };
    }
  }

  const scriptPath = process.env.DEPLOY_SCRIPT || '';
  if (scriptPath) {
    try {
      // Отложенный запуск, чтобы ответ API успел вернуться до перезапуска pm2
      const { spawn } = await import('node:child_process');
      const child = spawn('/bin/sh', ['-c', `sleep 3; "${scriptPath}"`], {
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
      return { triggered: true, message: 'Деплой запущен на сервере' };
    } catch (error) {
      return {
        triggered: false,
        message: `Не удалось запустить deploy-скрипт: ${(error as Error).message}`,
      };
    }
  }

  return {
    triggered: false,
    message: 'Изменения отправлены в GitHub. Деплой-скрипт не настроен (DEPLOY_SCRIPT / DEPLOY_WEBHOOK_URL).',
  };
}
