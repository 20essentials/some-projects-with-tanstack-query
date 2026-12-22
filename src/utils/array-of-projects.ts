const baseUrl = (path: string) =>
  `https://github.com/20essentials/some-projects-with-tanstack-query/blob/main/src/projects${path}/index.tsx`;

export const projects = [
  {
    urlFile: baseUrl("/03-basic"),
    titleProject: "Basic",
  },
  {
    urlFile: baseUrl("/20-simple"),
    titleProject: "Simple",
  },
  {
    urlFile: baseUrl("/15-playground"),
    titleProject: "Playground",
  },
  {
    urlFile: baseUrl("/02-auto-refetching"),
    titleProject: "Auto Refetching",
  },
  {
    urlFile: baseUrl("/12-nextjs-app-optimistic-updates"),
    titleProject: "Nextjs App Optimistic Updates",
  },
  {
    urlFile: baseUrl("/14-pagination"),
    titleProject: "Pagination",
  },
  {
    urlFile: baseUrl("/11-load-more-infinite-scroll"),
    titleProject: "Load More Infinite Scroll",
  },
  {
    urlFile: baseUrl("/10-infinite-query-with-max-pages"),
    titleProject: "Infinite Query With Max Pages",
  },
  {
    urlFile: baseUrl("/22-suspense"),
    titleProject: "Suspense",
  },
  {
    urlFile: baseUrl("/08-default-query-function"),
    titleProject: "Default Query Function",
  },
  {
    urlFile: baseUrl("/16-prefetching"),
    titleProject: "Prefetching",
  },
  {
    urlFile: baseUrl("/21-star-wars"),
    titleProject: "Star Wars",
  },
  {
    urlFile: baseUrl("/18-rick-morty-react-router"),
    titleProject: "Rick Morty React Router",
  },
  {
    urlFile: baseUrl("/13-offline-tanstack-router"),
    titleProject: "Offline Tanstack Router",
  },
  {
    urlFile: baseUrl("/01-algolia"),
    titleProject: "Algolia",
  },
  {
    urlFile: baseUrl("/19-shadow-dom"),
    titleProject: "Shadow Dom",
  },
  {
    urlFile: baseUrl("/09-devtools-panel"),
    titleProject: "Devtools Panel",
  },
  {
    urlFile: baseUrl("/06-chat"),
    titleProject: "Chat",
  },
  {
    urlFile: baseUrl("/05-batching"),
    titleProject: "Batching",
  },
  {
    urlFile: baseUrl("/04-basic-graphql-request"),
    titleProject: "Basic Graphql Request",
  },
  {
    urlFile: baseUrl("/23-suspense-streaming-nextjs-app-router"),
    titleProject: "Suspense Streaming Nextjs App Router",
  },
  {
    urlFile: baseUrl("/17-react-native"),
    titleProject: "React Native",
  },
  {
    urlFile: baseUrl("/07-contacts-tanstack-router"),
    titleProject: "Contacts TanStack Router",
  },
  {
    urlFile: baseUrl("/24-contacts-react-router"),
    titleProject: "Contacts React Router",
  },
  {
    urlFile: baseUrl("/25-offline-react-router"),
    titleProject: "Offline React Router",
  },
];
