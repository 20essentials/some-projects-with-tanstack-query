const baseUrl = (path: string) =>
  `https://github.com/20essentials/some-projects-with-tanstack-query/blob/main/src/projects${path}/index.tsx`;

export const projects = [
  {
    urlFile: baseUrl('/basic'),
    titleProject: 'Basic'
  },
  {
    urlFile: baseUrl('/simple'),
    titleProject: 'Simple'
  },
  {
    urlFile: baseUrl('/playground'),
    titleProject: 'Playground'
  },
  {
    urlFile: baseUrl('/auto-refetching'),
    titleProject: 'Auto Refetching'
  },
  {
    urlFile: baseUrl('/nextjs-app-optimistic-updates'),
    titleProject: 'Nextjs App Optimistic Updates'
  },
  {
    urlFile: baseUrl('/pagination'),
    titleProject: 'Pagination'
  },
  {
    urlFile: baseUrl('/load-more-infinite-scroll'),
    titleProject: 'Load More Infinite Scroll'
  },
  {
    urlFile: baseUrl('/infinite-query-with-max-pages'),
    titleProject: 'Infinite Query With Max Pages'
  },
  {
    urlFile: baseUrl('/suspense'),
    titleProject: 'Suspense'
  },
  {
    urlFile: baseUrl('/default-query-function'),
    titleProject: 'Default Query Function'
  },
  {
    urlFile: baseUrl('/prefetching'),
    titleProject: 'Prefetching'
  },
  {
    urlFile: baseUrl('/star-wars'),
    titleProject: 'Star Wars'
  },
  {
    urlFile: baseUrl('/rick-morty-react-router'),
    titleProject: 'Rick Morty React Router'
  },
  {
    urlFile: baseUrl('/offline-tanstack-router'),
    titleProject: 'Offline Tanstack Router'
  },
  {
    urlFile: baseUrl('/algolia'),
    titleProject: 'Algolia'
  },
  {
    urlFile: baseUrl('/shadow-dom'),
    titleProject: 'Shadow Dom'
  },
  {
    urlFile: baseUrl('/devtools-panel'),
    titleProject: 'Devtools Panel'
  },
  {
    urlFile: baseUrl('/chat'),
    titleProject: 'Chat'
  },
  {
    urlFile: baseUrl('/batching'),
    titleProject: 'Batching'
  },
  {
    urlFile: baseUrl('/basic-graphql-request'),
    titleProject: 'Basic Graphql Request'
  },
  {
    urlFile: baseUrl('/suspense-streaming-nextjs-app-router'),
    titleProject: 'Suspense Streaming Nextjs App Router'
  },
  {
    urlFile: baseUrl('/react-native'),
    titleProject: 'React Native'
  },
  {
    urlFile: baseUrl('/contacts-tanstack-router'),
    titleProject: 'Contacts TanStack Router'
  }
];
