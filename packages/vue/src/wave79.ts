import { defineComponent, h } from 'vue';
import { createDownloadDescriptor } from '@monok-ui/core';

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
