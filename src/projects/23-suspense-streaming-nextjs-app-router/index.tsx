import { Suspense } from "react";
import {
  QueryClient,
  QueryClientProvider,
  queryOptions,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

const waitQueries = {
  all: () => ["wait"] as const,
  detail: (wait: number) =>
    queryOptions({
      queryKey: [...waitQueries.all(), "detail", wait] as const,
      queryFn: () =>
        new Promise<string>((resolve) => {
          setTimeout(() => resolve(`waited ${wait}ms`), wait);
        }),
    }),
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      retry: 0,
    },
  },
});

function MyComponent({ wait }: { wait: number }) {
  const { data } = useSuspenseQuery(waitQueries.detail(wait));

  return <div>result: {data}</div>;
}

export default function MyPage() {
  return (
    <QueryClientProvider client={queryClient}>
      {Array.from({ length: 7 }, (_, index) => {
        const wait = (index + 1) * 100;

        return (
          <Suspense key={wait} fallback={<div>waiting {wait}....</div>}>
            <MyComponent wait={wait} />
          </Suspense>
        );
      })}

      <fieldset>
        <legend>
          combined <code>Suspense</code>-container
        </legend>
        <Suspense
          fallback={
            <>
              <div>waiting 800....</div>
              <div>waiting 900....</div>
              <div>waiting 1000....</div>
            </>
          }
        >
          <MyComponent wait={800} />
          <MyComponent wait={900} />
          <MyComponent wait={1000} />
        </Suspense>
      </fieldset>

      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
