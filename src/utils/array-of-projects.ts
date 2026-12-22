import { baseUrl } from "./functions";

const githubFile = (folder: string, file: string) =>
  `https://github.com/20essentials/some-projects-with-tanstack-query/blob/main/src/projects/${folder}/${file}`;

const project = (folder: string, titleProject: string, sourceFile: string) => ({
  imageSrc: baseUrl(`/assets/project-captures/${folder}.png`),
  sourceFile,
  titleProject,
  urlFile: githubFile(folder, sourceFile),
});

export const projects = [
  project("03-basic", "Basic", "index.tsx"),
  project("20-simple", "Simple", "index.tsx"),
  project("15-playground", "Playground", "index.tsx"),
  project("02-auto-refetching", "Auto Refetching", "index.tsx"),
  project(
    "12-nextjs-app-optimistic-updates",
    "Nextjs App Optimistic Updates",
    "index.tsx",
  ),
  project("14-pagination", "Pagination", "index.tsx"),
  project(
    "11-load-more-infinite-scroll",
    "Load More Infinite Scroll",
    "index.tsx",
  ),
  project(
    "10-infinite-query-with-max-pages",
    "Infinite Query With Max Pages",
    "index.tsx",
  ),
  project("22-suspense", "Suspense", "queries.ts"),
  project("08-default-query-function", "Default Query Function", "index.tsx"),
  project("16-prefetching", "Prefetching", "index.tsx"),
  project("21-star-wars", "Star Wars", "index.tsx"),
  project("18-rick-morty-react-router", "Rick Morty React Router", "index.tsx"),
  project("13-offline-tanstack-router", "Offline Tanstack Router", "index.tsx"),
  project("01-algolia", "Algolia", "queries.ts"),
  project("19-shadow-dom", "Shadow Dom", "queries.ts"),
  project("09-devtools-panel", "Devtools Panel", "index.tsx"),
  project("06-chat", "Chat", "index.tsx"),
  project("05-batching", "Batching", "index.tsx"),
  project("04-basic-graphql-request", "Basic Graphql Request", "index.tsx"),
  project(
    "23-suspense-streaming-nextjs-app-router",
    "Suspense Streaming Nextjs App Router",
    "index.tsx",
  ),
  project("17-react-native", "React Native", "index.tsx"),
  project(
    "07-contacts-tanstack-router",
    "Contacts TanStack Router",
    "index.tsx",
  ),
  project("24-contacts-react-router", "Contacts React Router", "index.tsx"),
  project("25-offline-react-router", "Offline React Router", "index.tsx"),
];
