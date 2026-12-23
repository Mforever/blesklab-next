'use client';

import { useMemo, useRef, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TiptapImage from '@tiptap/extension-image';
import Placeholder from '@tiptap/extension-placeholder';
import { Node, mergeAttributes } from '@tiptap/core';
import { TableKit } from '@tiptap/extension-table';
import { parseVkVideoUrl } from '@/lib/content/vk';
import { uploadImageFile } from '@/lib/admin/client';
import { btnSecondary, btnPrimary, inputClass } from '@/components/admin/ui';

const VkVideo = Node.create({
  name: 'vkVideo',
  group: 'block',
  atom: true,
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
    };
  },
  parseHTML() {
    return [
      {
        tag: 'iframe[src*="vkvideo.ru"]',
        getAttrs: (el) => {
          if (typeof el === 'string') return false;
          const src = el.getAttribute('src');
          return src ? { src } : false;
        },
      },
      {
        tag: 'iframe[src*="vk.com"]',
        getAttrs: (el) => {
          if (typeof el === 'string') return false;
          const src = el.getAttribute('src');
          if (!src || !src.includes('video_ext')) return false;
          return { src };
        },
      },
    ];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      'iframe',
      mergeAttributes(
        {
          class: 'vk-video',
          allow: 'autoplay; encrypted-media; fullscreen; picture-in-picture; screen-wake-lock;',
          allowfullscreen: 'true',
          frameborder: '0',
          loading: 'lazy',
          title: 'Видео VK',
        },
        HTMLAttributes
      ),
    ];
  },
});

// Врезка (выделенный блок) — в статье рендерится как .info-box.
const InfoBox = Node.create({
  name: 'infoBox',
  group: 'block',
  content: 'block+',
  defining: true,
  parseHTML() {
    return [{ tag: 'div.info-box' }];
  },
  renderHTML({ HTMLAttributes }) {
    return ['div', mergeAttributes(HTMLAttributes, { class: 'info-box' }), 0];
  },
});

function ToolbarButton({
  children,
  onClick,
  active = false,
  disabled = false,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  title?: string;
}) {
  return (
    <button
      type="button"
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors disabled:opacity-40 ${active
        ? 'bg-accent text-bg-primary'
        : 'bg-bg-secondary text-text-secondary hover:text-accent border border-white/10'
        }`}
    >
      {children}
    </button>
  );
}

export default function TipTapEditor({
  value,
  onChange,
  folder = 'articles',
}: {
  value: string;
  onChange: (html: string) => void;
  folder?: string;
}) {
  const [showPreview, setShowPreview] = useState(false);
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [modal, setModal] = useState<'imageUrl' | 'video' | 'link' | null>(null);
  const [modalValue, setModalValue] = useState('');

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
        link: {
          openOnClick: false,
          autolink: true,
          HTMLAttributes: { rel: 'noopener noreferrer' },
        },
      }),
      TiptapImage.configure({
        HTMLAttributes: { class: 'article-image' },
      }),
      Placeholder.configure({
        placeholder: 'Текст статьи. Используйте панель сверху для форматирования, фото, ссылок и видео VK...',
      }),
      TableKit.configure({
        table: { resizable: false },
      }),
      InfoBox,
      VkVideo,
    ],
    content: value || '<p></p>',
    onUpdate: ({ editor: ed }) => onChange(ed.getHTML()),
    editorProps: {
      attributes: {
        class: 'tiptap focus:outline-none min-h-[420px] p-4 text-sm leading-relaxed',
      },
    },
  });

  const wordCount = useMemo(() => {
    const text = (value || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return text ? text.split(' ').length : 0;
  }, [value]);

  if (!editor) {
    return (
      <div className="bg-bg-secondary rounded-xl border border-white/10 p-4 text-text-secondary text-sm">
        Загрузка редактора...
      </div>
    );
  }

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setStatus('');
    try {
      const result = await uploadImageFile(file, folder);
      const alt = window.prompt('Alt-текст для изображения (необязательно)', '') || '';
      editor.chain().focus().setImage({ src: result.src, alt }).run();
    } catch (error) {
      setStatus((error as Error).message || 'Ошибка загрузки изображения');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const openModal = (type: 'imageUrl' | 'video' | 'link') => {
    setModal(type);
    setModalValue('');
    setStatus('');
  };

  const applyModal = () => {
    const raw = modalValue.trim();
    if (!raw) return;
    if (modal === 'imageUrl') {
      const alt = window.prompt('Alt-текст для изображения (необязательно)', '') || '';
      editor.chain().focus().setImage({ src: raw, alt }).run();
      setModal(null);
    } else if (modal === 'link') {
      const href = /^(https?:|mailto:|tel:|\/)/i.test(raw) ? raw : `https://${raw}`;
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run();
      setModal(null);
    } else if (modal === 'video') {
      const parsed = parseVkVideoUrl(raw);
      if (!parsed) {
        setStatus('Некорректная ссылка на VK Видео. Пример: https://vkvideo.ru/video-123456_789012 или https://vkvideo.ru/video_ext.php?oid=-123&id=456&hash=abc');
        return;
      }
      editor.chain().focus().insertContent({ type: 'vkVideo', attrs: { src: parsed.embedUrl } }).run();
      setModal(null);
    }
  };

  return (
    <div className="bg-bg-secondary rounded-xl border border-white/10 overflow-hidden">
      {/* Панель инструментов */}
      <div className="flex flex-wrap gap-1.5 p-2 border-b border-white/10 bg-bg-element/60">
        <ToolbarButton
          title="Жирный"
          active={editor.isActive('bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          B
        </ToolbarButton>
        <ToolbarButton
          title="Курсив"
          active={editor.isActive('italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          I
        </ToolbarButton>
        <ToolbarButton
          title="Зачёркнутый"
          active={editor.isActive('strike')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          S
        </ToolbarButton>
        <span className="w-px bg-white/10 mx-1" />
        <ToolbarButton
          title="Заголовок H2"
          active={editor.isActive('heading', { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          H2
        </ToolbarButton>
        <ToolbarButton
          title="Заголовок H3"
          active={editor.isActive('heading', { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          H3
        </ToolbarButton>
        <span className="w-px bg-white/10 mx-1" />
        <ToolbarButton
          title="Маркированный список"
          active={editor.isActive('bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          • Список
        </ToolbarButton>
        <ToolbarButton
          title="Нумерованный список"
          active={editor.isActive('orderedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          1. Список
        </ToolbarButton>
        <ToolbarButton
          title="Цитата"
          active={editor.isActive('blockquote')}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          Цитата
        </ToolbarButton>
        <ToolbarButton
          title="Код"
          active={editor.isActive('codeBlock')}
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
        >
          Код
        </ToolbarButton>
        <ToolbarButton
          title="Врезка (выделенный блок с акцентом)"
          active={editor.isActive('infoBox')}
          onClick={() => editor.chain().focus().toggleWrap('infoBox').run()}
        >
          Врезка
        </ToolbarButton>
        <ToolbarButton
          title="Вставить таблицу 3×3"
          active={editor.isActive('table')}
          onClick={() =>
            editor
              .chain()
              .focus()
              .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
              .run()
          }
        >
          Таблица
        </ToolbarButton>
        {editor.isActive('table') && (
          <>
            <ToolbarButton title="Добавить строку ниже" onClick={() => editor.chain().focus().addRowAfter().run()}>
              +строка
            </ToolbarButton>
            <ToolbarButton title="Добавить столбец справа" onClick={() => editor.chain().focus().addColumnAfter().run()}>
              +столбец
            </ToolbarButton>
            <ToolbarButton title="Удалить текущую строку" onClick={() => editor.chain().focus().deleteRow().run()}>
              −строка
            </ToolbarButton>
            <ToolbarButton title="Удалить текущий столбец" onClick={() => editor.chain().focus().deleteColumn().run()}>
              −столбец
            </ToolbarButton>
            <ToolbarButton title="Удалить таблицу" onClick={() => editor.chain().focus().deleteTable().run()}>
              Уд. таблицу
            </ToolbarButton>
          </>
        )}
        <span className="w-px bg-white/10 mx-1" />
        <ToolbarButton
          title="Вставить ссылку"
          active={editor.isActive('link')}
          onClick={() => openModal('link')}
        >
          Ссылка
        </ToolbarButton>
        <ToolbarButton
          title="Убрать ссылку"
          disabled={!editor.isActive('link')}
          onClick={() => editor.chain().focus().unsetLink().run()}
        >
          Без ссылки
        </ToolbarButton>
        <ToolbarButton title="Загрузить фото" disabled={busy} onClick={() => fileRef.current?.click()}>
          {busy ? 'Загрузка...' : 'Фото файлом'}
        </ToolbarButton>
        <ToolbarButton title="Фото по URL" onClick={() => openModal('imageUrl')}>
          Фото по URL
        </ToolbarButton>
        <ToolbarButton title="Вставить видео VK" onClick={() => openModal('video')}>
          Видео VK
        </ToolbarButton>
        <span className="w-px bg-white/10 mx-1" />
        <ToolbarButton
          title="Отменить"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          ↶
        </ToolbarButton>
        <ToolbarButton
          title="Повторить"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          ↷
        </ToolbarButton>
        <span className="flex-1" />
        <ToolbarButton
          title="Предпросмотр"
          active={showPreview}
          onClick={() => setShowPreview((v) => !v)}
        >
          {showPreview ? 'Редактор' : 'Предпросмотр'}
        </ToolbarButton>
      </div>

      <input
        ref={fileRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        className="hidden"
        onChange={(e) => handleUpload(e.target.files?.[0])}
      />

      {modal && (
        <div className="p-3 bg-bg-element border-b border-white/10 flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
          <div className="text-xs text-text-secondary shrink-0">
            {modal === 'link' ? 'Адрес ссылки:' : modal === 'video' ? 'Ссылка на VK Видео:' : 'URL изображения:'}
          </div>
          <input
            className={inputClass}
            value={modalValue}
            onChange={(e) => setModalValue(e.target.value)}
            placeholder={
              modal === 'video'
                ? 'https://vkvideo.ru/video-123456_789012'
                : modal === 'link'
                  ? 'https://example.com или /advice/...'
                  : '/images/... или https://...'
            }
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                applyModal();
              }
            }}
          />
          <div className="flex gap-2 shrink-0">
            <button type="button" className={btnPrimary} onClick={applyModal}>
              Вставить
            </button>
            <button type="button" className={btnSecondary} onClick={() => setModal(null)}>
              Отмена
            </button>
          </div>
        </div>
      )}

      {status && (
        <div className="px-3 py-2 text-xs text-red-400 bg-red-500/10 border-b border-red-500/20" role="alert">
          {status}
        </div>
      )}

      {/* Контент */}
      {showPreview ? (
        <div className="min-h-[420px] p-4 bg-bg-primary">
          {value ? (
            <div className="advice-content" dangerouslySetInnerHTML={{ __html: value }} />
          ) : (
            <p className="text-text-secondary/50 text-sm">Пока пусто</p>
          )}
        </div>
      ) : (
        <EditorContent editor={editor} />
      )}

      <div className="px-3 py-2 border-t border-white/10 text-[11px] text-text-secondary/50">
        Слов: примерно {wordCount}
      </div>
    </div>
  );
}
