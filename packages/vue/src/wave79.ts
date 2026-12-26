import { defineComponent, h } from 'vue';
import { createDownloadDescriptor, parseVaryHeader } from '@monok-ui/core';

export const MkVaryHeaderBadge = defineComponent({
  name: 'MkVaryHeaderBadge',
  props: {
    header: { type: String, required: true },
  },
  setup(props) {
    return () => {
      const parsed = parseVaryHeader(props.header);
      const state = !parsed ? 'invalid' : parsed.wildcard ? 'wildcard' : parsed.headers.length === 0 ? 'empty' : 'valid';
      const label = !parsed
        ? 'Invalid Vary'
        : parsed.wildcard
          ? 'Vary: *'
          : parsed.headers.length === 0
            ? 'Vary: (none)'
            : `Vary: ${parsed.headers.join(', ')}`;
      return h('span', { 'data-scope': 'vary-header', 'data-part': 'root', 'data-state': state }, label);
    };
  },
});

export const MkDownloadButton = defineComponent({
  name: 'MkDownloadButton',
  props: {
    fileName: { type: String, required: true },
    mimeType: { type: String, default: 'application/octet-stream' },
    href: { type: String, default: undefined },
    label: { type: String, default: undefined },
  },
  setup(props) {
    return () => {
      const desc = createDownloadDescriptor(props.fileName, props.mimeType);
      return h(
        'a',
        {
          'data-scope': 'download-trigger',
          'data-part': 'root',
          'data-valid': desc.valid ? 'true' : 'false',
          'data-mime': desc.mimeType,
          download: desc.fileName,
          href: props.href,
        },
        props.label ?? `Download ${desc.fileName}`,
      );
    };
  },
});
