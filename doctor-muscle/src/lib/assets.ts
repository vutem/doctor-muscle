const files = import.meta.glob<string>('../assets/img/*.webp', { eager: true, query: '?url', import: 'default' })
export const img = (name: string): string | undefined => files[`../assets/img/${name}.webp`]
