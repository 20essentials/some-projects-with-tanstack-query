import { useState } from "react";
import {
  QueryClient,
  QueryClientProvider,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

type Movie = {
  title: string;
  year: number;
};

type MovieDetails = Movie & {
  plot: string;
  actors: Array<string>;
};

const movies: Array<MovieDetails> = [
  {
    title: "Rush",
    year: 2013,
    plot: "A re-creation of the 1970s rivalry between Formula One rivals James Hunt and Niki Lauda.",
    actors: ["Daniel Brühl", "Chris Hemsworth", "Olivia Wilde"],
  },
  {
    title: "Prisoners",
    year: 2013,
    plot: "A father takes matters into his own hands when his daughter and her friend go missing.",
    actors: ["Hugh Jackman", "Jake Gyllenhaal", "Viola Davis"],
  },
  {
    title: "The Hunger Games: Catching Fire",
    year: 2013,
    plot: "Katniss Everdeen and Peeta Mellark become targets of the Capitol after their victory.",
    actors: ["Jennifer Lawrence", "Josh Hutcherson", "Liam Hemsworth"],
  },
  {
    title: "Gravity",
    year: 2013,
    plot: "A medical engineer and an astronaut survive together after an accident leaves them adrift in space.",
    actors: ["Sandra Bullock", "George Clooney", "Ed Harris"],
  },
  {
    title: "The Great Gatsby",
    year: 2013,
    plot: "A Midwestern war veteran is drawn to the past and lifestyle of his millionaire neighbor.",
    actors: ["Leonardo DiCaprio", "Carey Mulligan", "Joel Edgerton"],
  },
  {
    title: "The Conjuring",
    year: 2013,
    plot: "Paranormal investigators help a family terrorized by a dark presence in their farmhouse.",
    actors: ["Patrick Wilson", "Vera Farmiga", "Ron Livingston"],
  },
];

const moviesQueries = {
  all: () => ["movies"] as const,
  list: () =>
    ({
      queryKey: [...moviesQueries.all(), "list"] as const,
      queryFn: async (): Promise<Array<Movie>> => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        return movies.map(({ title, year }) => ({ title, year }));
      },
    }) as const,
  detail: (title: string) =>
    ({
      queryKey: [...moviesQueries.all(), "detail", title] as const,
      queryFn: async (): Promise<MovieDetails> => {
        await new Promise((resolve) => setTimeout(resolve, 900));
        const result = movies.find((movie) => movie.title === title);
        if (!result) throw new Error("Movie not found");
        return result;
      },
    }) as const,
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
    },
  },
});

function MoviesList({ onSelect }: { onSelect: (title: string) => void }) {
  const { isPending, isError, error, data, isFetching, refetch } = useQuery(
    moviesQueries.list(),
  );

  if (isPending) return <p>Loading movies...</p>;

  if (isError) return <p>Error: {error.message}</p>;

  return (
    <div>
      <button
        type="button"
        onClick={() => void refetch()}
        disabled={isFetching}
      >
        {isFetching ? "Refreshing..." : "Refresh movies"}
      </button>
      <ul>
        {data.map((movie) => (
          <li key={movie.title}>
            <button type="button" onClick={() => onSelect(movie.title)}>
              {movie.title} ({movie.year})
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MovieDetails({
  title,
  onBack,
}: {
  title: string;
  onBack: () => void;
}) {
  const queryClient = useQueryClient();
  const movieDetailQuery = moviesQueries.detail(title);
  const { isPending, isError, error, data, isFetching, refetch } = useQuery({
    queryKey: movieDetailQuery.queryKey,
    queryFn: movieDetailQuery.queryFn,
    placeholderData: () =>
      queryClient
        .getQueryData<Array<Movie>>(moviesQueries.list().queryKey)
        ?.find((movie) => movie.title === title),
  });

  if (isError) return <p>Error: {error.message}</p>;

  return (
    <article>
      <button type="button" onClick={onBack}>
        Back
      </button>
      {isPending ? (
        <p>Loading movie...</p>
      ) : (
        <>
          <h2>
            {data.title} ({data.year})
          </h2>
          {"plot" in data ? (
            <>
              <p>{data.plot}</p>
              <p>{data.actors.join(", ")}</p>
            </>
          ) : (
            <p>Loading details...</p>
          )}
        </>
      )}
      <button
        type="button"
        onClick={() => void refetch()}
        disabled={isFetching}
      >
        {isFetching ? "Refreshing..." : "Refresh movie"}
      </button>
    </article>
  );
}

export default function App() {
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <section>
        <h1>React Native Movies</h1>
        {selectedTitle ? (
          <MovieDetails
            title={selectedTitle}
            onBack={() => setSelectedTitle(null)}
          />
        ) : (
          <MoviesList onSelect={setSelectedTitle} />
        )}
      </section>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
