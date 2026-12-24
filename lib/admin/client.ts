import type { CollectionName, SiteSettings } from '@/lib/content/schemas';
import type { ArticleStatsMeta, ArticleStatsSummary } from '@/lib/content/article-stats';

export interface AdminArticleStatsTotals {
  views30: number;
  viewsTotal: number;
  finishedTotal: number;
  finishRatePercent: number | null;
  votes: number;
  up: number;
  down: number;
  helpfulPercent: number | null;
}

export interface AdminArticleStatsResponse {
  success: boolean;
  items: Record<string, ArticleStatsSummary>;
  totals: AdminArticleStatsTotals;
  meta: ArticleStatsMeta;
}

export interface ArticleReportResponse {
  success: boolean;
  sent: boolean;
  message: string;
}

export interface ApiErrorDetail {
  path: string;
  message: string;
}

export class ApiError extends Error {
  details?: ApiErrorDetail[];
  constructor(message: string, details?: ApiErrorDetail[]) {
    super(message);
    this.name = 'ApiError';
    this.details = details;
  }
}

export interface DeployResult {
  triggered: boolean;
  message: string;
}

async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, init);
  } catch {
    throw new ApiError('Сетевая ошибка. Проверьте подключение и попробуйте ещё раз.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data || data.success === false) {
    const details: ApiErrorDetail[] | undefined = Array.isArray(data?.details) ? data.details : undefined;
    const detailText = details?.length
      ? '\n' + details.map((d) => `${d.path ? d.path + ': ' : ''}${d.message}`).join('\n')
      : '';
    throw new ApiError((data?.error || `Ошибка запроса (${response.status})`) + detailText, details);
  }
  return data as T;
}

export async function listCollection<T>(collection: CollectionName): Promise<T[]> {
  const data = await apiRequest<{ items: T[] }>(`/api/admin/collections/${collection}`, {
    cache: 'no-store',
  });
  return data.items || [];
}

export async function saveCollectionItem<T>(
  collection: CollectionName,
  item: unknown
): Promise<{ item: T; deploy: DeployResult }> {
  return apiRequest<{ item: T; deploy: DeployResult }>(`/api/admin/collections/${collection}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ item }),
  });
}

export async function deleteCollectionItem(
  collection: CollectionName,
  id: string
): Promise<{ deploy: DeployResult }> {
  return apiRequest<{ deploy: DeployResult }>(
    `/api/admin/collections/${collection}?id=${encodeURIComponent(id)}`,
    { method: 'DELETE' }
  );
}

export async function getSiteSettingsAdmin(): Promise<SiteSettings> {
  const data = await apiRequest<{ settings: SiteSettings }>('/api/admin/site', { cache: 'no-store' });
  return data.settings;
}

export async function saveSiteSettingsAdmin(
  settings: SiteSettings
): Promise<{ settings: SiteSettings; deploy: DeployResult }> {
  return apiRequest<{ settings: SiteSettings; deploy: DeployResult }>('/api/admin/site', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ settings }),
  });
}

export async function uploadImageFile(
  file: File,
  folder: string,
  preset?: string
): Promise<{ src: string; width: number; height: number }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);
  if (preset) formData.append('preset', preset);
  return apiRequest<{ src: string; width: number; height: number }>('/api/admin/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function triggerDeployRequest(): Promise<DeployResult> {
  return apiRequest<DeployResult>('/api/admin/deploy', { method: 'POST' });
}

export async function getAdminArticleStats(): Promise<AdminArticleStatsResponse> {
  return apiRequest<AdminArticleStatsResponse>('/api/admin/articles/stats', { cache: 'no-store' });
}

export async function sendArticleAnalyticsReportRequest(
  kind: 'last30' | 'month',
  force = false
): Promise<ArticleReportResponse> {
  return apiRequest<ArticleReportResponse>('/api/admin/articles/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, force }),
  });
}
