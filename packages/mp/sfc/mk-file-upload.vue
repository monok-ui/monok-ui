<template>
  <mk-field :label="label" :description="description" :error="error || problem">
    <view
      :class="part('file-upload', 'dropzone', { invalid: invalid || Boolean(error || problem), disabled: !snapshot.canAddMore })"
      :hover-class="snapshot.canAddMore ? 'mk-pressed' : 'none'"
      role="button"
      :aria-label="[label || ariaLabel, theme.messages.chooseFiles].filter(Boolean).join(', ')"
      :aria-disabled="!snapshot.canAddMore"
      @tap="choose"
    >
      <view :class="part('file-upload', 'icon')" aria-hidden="true" />
      <slot><text :class="part('file-upload', 'prompt')">{{ theme.messages.chooseFiles }}</text></slot>
    </view>
    <view v-if="snapshot.files.length > 0" :class="part('file-upload', 'list')" role="list">
      <view v-for="file in snapshot.files" :key="file.id" :class="part('file-upload', 'item')" role="listitem">
        <text :class="part('file-upload', 'name')">{{ file.name }}</text>
        <text :class="part('file-upload', 'size')">{{ formatFileSize(file.size, theme.locale) }}</text>
        <view
          :class="part('file-upload', 'remove', { disabled })"
          :hover-class="disabled ? 'none' : 'mk-pressed'"
          role="button"
          :aria-disabled="disabled"
          :aria-label="formatMessage(theme.messages.removeItem, { label: file.name })"
          @tap="send({ type: 'REMOVE_FILE', id: file.id })"
        >
          <view :class="part('chip', 'remove-mark')" />
        </view>
      </view>
    </view>
  </mk-field>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { formatFileSize } from '@monok-ui/core/byte-format';
import { createFileUploadMachine, type FileDescriptor, type RejectedFile } from '@monok-ui/core/file-upload';
import { formatMessage } from '@monok-ui/core/i18n';
import { useMachine, usePart, useTheme } from './internal/shared';
import MkField from './mk-field.vue';

const part = usePart();
const theme = useTheme();

export interface MkUploadFile {
  /** Temporary path for `uni.uploadFile` or a preview. */
  path: string;
  /** Size in bytes. */
  size: number;
  /** Taken from the path when the platform gives none. */
  name?: string;
  /** Such as `image/png`. WeChat only knows `image`, `video` and `file`. */
  type?: string;
}

export interface MkFileUploadProps {
  /** Accepted types: endings such as `.pdf`, or `image/*` and `video/*`. */
  accept?: string[];
  /** Largest size of one file, in bytes. */
  maxSize?: number;
  /** How many files can be chosen. */
  maxFiles?: number;
  /**
   * Opens a picker of your own and returns what was chosen. Needed in apps, which have no built-in one.
   * Without it WeChat offers files from chats, and a browser its file dialog.
   */
  pick?: (options: { count: number }) => MkUploadFile[] | Promise<MkUploadFile[]>;
  /** Visible label above the field. Also its name for screen readers. */
  label?: string;
  /** Help text. */
  description?: string;
  /** Error text below the field. Also marks the field invalid. */
  error?: string;
  /** Marks the field invalid without an error message. */
  invalid?: boolean;
  /** Blocks choosing and removing files. */
  disabled?: boolean;
  /** Name for screen readers when there is no `label`. */
  ariaLabel?: string;
}

/** @slot default - Content of the area that opens the picker, in place of the built-in prompt. */
const props = withDefaults(defineProps<MkFileUploadProps>(), {
  accept: undefined,
  maxSize: undefined,
  maxFiles: 1,
  pick: undefined,
  label: undefined,
  description: undefined,
  error: undefined,
  invalid: false,
  disabled: false,
  ariaLabel: undefined,
});
const emit = defineEmits<{
  /** All chosen files, after every change. */
  (e: 'change', files: MkUploadFile[]): void;
  /** Files that were turned away, and why. */
  (e: 'reject', rejected: RejectedFile[]): void;
}>();

/** The chosen files by id, because the machine only knows their names, sizes and types. */
const chosen = new Map<string, MkUploadFile>();
const forget = (kept: readonly FileDescriptor[]) => {
  const ids = new Set(kept.map(({ id }) => id));
  for (const id of [...chosen.keys()]) if (!ids.has(id)) chosen.delete(id);
};
const rejected = ref<RejectedFile[]>([]);
const REASONS = { type: 'fileWrongType', size: 'fileTooLarge', count: 'tooManyFiles' } as const;
const problem = computed(() => {
  const first = rejected.value[0];
  return first ? formatMessage(theme.value.messages[REASONS[first.reason]], { label: first.name }) : '';
});

const { snapshot, send } = useMachine(createFileUploadMachine, () => ({
  accept: props.accept,
  maxSizeBytes: props.maxSize,
  maxFiles: props.maxFiles,
  disabled: props.disabled,
  onFilesChange: (files: FileDescriptor[]) => {
    rejected.value = [];
    emit('change', files.map(({ id }) => chosen.get(id)!));
    forget(files);
  },
  onReject: (files: RejectedFile[]) => {
    rejected.value = files;
    emit('reject', files);
  },
}));

/** Endings such as `.pdf` for the platform's picker, or nothing when `accept` has other types too. */
const endings = () => {
  const accept = props.accept ?? [];
  return accept.length > 0 && accept.every((it) => it.startsWith('.')) ? accept : undefined;
};
const media = () =>
  (['image', 'video'] as const).find((it) => props.accept?.length && props.accept.every((type) => type.startsWith(`${it}/`)));

function openPicker(count: number): MkUploadFile[] | Promise<MkUploadFile[]> {
  if (props.pick) return props.pick({ count });
  return new Promise((resolve, reject) => {
    const answer = {
      count,
      success: ({ tempFiles }: { tempFiles: MkUploadFile[] }) => resolve(Array.from(tempFiles)),
      fail: ({ errMsg }: { errMsg?: string }) => (/cancel/.test(errMsg ?? '') ? resolve([]) : reject(new Error(errMsg))),
    };
    // #ifdef MP-WEIXIN || MP-QQ
    // The platform filters by ending only among files that are neither pictures nor videos.
    uni.chooseMessageFile({ ...answer, count: Math.min(100, count), type: media() ?? 'all' });
    // #endif
    // #ifdef H5
    uni.chooseFile({ ...answer, type: media() ?? 'all', extension: endings() });
    // #endif
    // #ifndef MP-WEIXIN || MP-QQ || H5
    reject(new Error('mk-file-upload needs `pick` on this platform.'));
    // #endif
  });
}

function describe(file: MkUploadFile & { lastModified?: number; time?: number }): FileDescriptor {
  const name = file.name || file.path?.split('/').pop() || 'file';
  const kind = file.type ?? '';
  const descriptor = {
    // The same file chosen twice counts once.
    id: [name, file.size, file.lastModified ?? file.time ?? file.path].join('|'),
    name,
    size: file.size,
    type: kind === 'image' || kind === 'video' ? `${kind}/${name.split('.').pop()}` : kind,
  };
  if (!chosen.has(descriptor.id)) chosen.set(descriptor.id, file);
  return descriptor;
}

async function choose() {
  if (!snapshot.value.canAddMore) return;
  try {
    const files = await openPicker(props.maxFiles - snapshot.value.files.length);
    if (files.length > 0) send({ type: 'ADD_FILES', files: files.map(describe) });
    forget(snapshot.value.files);
  } catch (error) {
    console.error(error);
  }
}
</script>
