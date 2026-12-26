import { computed, ref } from 'vue';

export const FRUIT = ['Apple', 'Apricot', 'Banana', 'Cherry', 'Durian'].map((label) => ({
  value: label.toLowerCase(),
  label,
  disabled: label === 'Cherry',
}));

export const STYLES = [
  { value: 'bold', label: 'Bold' },
  { value: 'italic', label: 'Italic' },
  { value: 'strike', label: 'Strike', disabled: true },
];

export const PLANS = [
  { value: 'free', label: 'Free' },
  { value: 'team', label: 'Team', description: 'Up to ten people' },
  { value: 'big', label: 'Company', disabled: true },
];

export function useLog() {
  const entries = ref<string[]>([]);
  return { log: computed(() => entries.value.join('|')), add: (entry: string) => entries.value.push(entry) };
}

export function formText(event: Event): string {
  return new URLSearchParams(new FormData(event.currentTarget as HTMLFormElement) as never).toString();
}
