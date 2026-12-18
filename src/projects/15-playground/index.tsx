import {
  mutationOptions,
  QueryClient,
  QueryClientProvider,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useState } from 'react';
import type { ChangeEvent, Dispatch, SetStateAction } from 'react';

type Todo = {
  id: number;
  name: string;
  notes: string;
};

type Todos = Array<Todo>;

let nextId = 0;
let list: Todos = [
  'apple',
  'banana',
  'pineapple',
  'grapefruit',
  'dragonfruit',
  'grapes',
].map((name) => ({ id: nextId++, name, notes: 'These are some notes' }));

const serverConfig = {
  errorRate: 0.05,
  queryTimeMin: 1000,
  queryTimeMax: 2000,
};

function request<T>(
  action: () => T,
  errorMessage: string,
  signal?: AbortSignal
): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => {
        signal?.removeEventListener('abort', onAbort);
        if (Math.random() < serverConfig.errorRate) {
          reject(new Error(errorMessage));
          return;
        }
        try {
          resolve(action());
        } catch (error) {
          reject(error);
        }
      },
      serverConfig.queryTimeMin +
        Math.random() * (serverConfig.queryTimeMax - serverConfig.queryTimeMin)
    );

    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('The request was aborted', 'AbortError'));
    };

    if (signal?.aborted) {
      onAbort();
    } else {
      signal?.addEventListener('abort', onAbort, { once: true });
    }
  });
}

const todosAPI = {
  getTodos: (filter: string, signal: AbortSignal): Promise<Todos> =>
    request(
      () => list.filter((todo) => todo.name.includes(filter)),
      JSON.stringify({ getTodos: { filter } }, null, 2),
      signal
    ),
  getTodo: (id: number): Promise<Todo> =>
    request(
      () => {
        const todo = list.find((item) => item.id === id);
        if (!todo) {
          throw new Error(`Todo with id ${id} not found`);
        }
        return todo;
      },
      JSON.stringify({ getTodo: { id } }, null, 2)
    ),
  createTodo: ({ name, notes }: Omit<Todo, 'id'>): Promise<Todo> =>
    request(
      () => {
        const todo = { name, notes, id: nextId++ };
        list = [...list, todo];
        return todo;
      },
      JSON.stringify({ createTodo: { name, notes } }, null, 2)
    ),
  updateTodo: (todo: Todo): Promise<Todo> =>
    request(
      () => {
        list = list.map((item) => (item.id === todo.id ? todo : item));
        return todo;
      },
      JSON.stringify({ updateTodo: todo }, null, 2)
    ),
};

const todosQueries = {
  all: () => ['todos'] as const,
  lists: () => [...todosQueries.all(), 'list'] as const,
  list: (filter: string) =>
    queryOptions({
      queryKey: [...todosQueries.lists(), { filter }] as const,
      queryFn: ({ signal }) => todosAPI.getTodos(filter, signal),
    }),
  detail: (id: number) =>
    queryOptions({
      queryKey: [...todosQueries.all(), 'detail', id] as const,
      queryFn: () => todosAPI.getTodo(id),
    }),
};

const todosMutations = {
  create: () =>
    mutationOptions({
      mutationFn: todosAPI.createTodo,
    }),
  update: () =>
    mutationOptions({
      mutationFn: todosAPI.updateTodo,
    }),
};

const initialStaleTime = 1000;
const initialGcTime = 3000;

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: initialStaleTime,
      gcTime: initialGcTime,
    },
  },
});

function onNumberChange(setValue: (value: number) => void) {
  return (event: ChangeEvent<HTMLInputElement>) => {
    const value = event.target.valueAsNumber;
    if (!Number.isNaN(value)) {
      setValue(value);
    }
  };
}

function Root() {
  const [staleTime, setStaleTime] = useState(initialStaleTime);
  const [gcTime, setGcTime] = useState(initialGcTime);
  const [localErrorRate, setLocalErrorRate] = useState(serverConfig.errorRate);
  const [localFetchTimeMin, setLocalFetchTimeMin] = useState(
    serverConfig.queryTimeMin
  );
  const [localFetchTimeMax, setLocalFetchTimeMax] = useState(
    serverConfig.queryTimeMax
  );

  useEffect(() => {
    serverConfig.errorRate = localErrorRate;
    serverConfig.queryTimeMin = localFetchTimeMin;
    serverConfig.queryTimeMax = localFetchTimeMax;
  }, [localErrorRate, localFetchTimeMax, localFetchTimeMin]);

  useEffect(() => {
    queryClient.setDefaultOptions({
      queries: {
        staleTime,
        gcTime,
      },
    });
  }, [gcTime, staleTime]);

  return (
    <QueryClientProvider client={queryClient}>
      <p>
        The "staleTime" and "gcTime" durations have been altered in this example
        to show how query stale-ness and query caching work on a granular level
      </p>
      <div>
        Stale Time:{' '}
        <input
          type="number"
          min="0"
          step="1000"
          defaultValue={staleTime}
          onChange={onNumberChange(setStaleTime)}
          style={{ width: '100px' }}
        />
      </div>
      <div>
        Garbage collection Time:{' '}
        <input
          type="number"
          min="0"
          step="1000"
          defaultValue={gcTime}
          onChange={onNumberChange(setGcTime)}
          style={{ width: '100px' }}
        />
      </div>
      <br />
      <div>
        Error Rate:{' '}
        <input
          type="number"
          min="0"
          max="1"
          step=".05"
          defaultValue={localErrorRate}
          onChange={onNumberChange(setLocalErrorRate)}
        />
      </div>
      <div>
        Fetch Time Min:{' '}
        <input
          type="number"
          min="1"
          step="500"
          defaultValue={localFetchTimeMin}
          onChange={onNumberChange(setLocalFetchTimeMin)}
          style={{ width: '60px' }}
        />{' '}
      </div>
      <div>
        Fetch Time Max:{' '}
        <input
          type="number"
          min="1"
          step="500"
          defaultValue={localFetchTimeMax}
          onChange={onNumberChange(setLocalFetchTimeMax)}
          style={{ width: '60px' }}
        />
      </div>
      <br />
      <App />
      <br />
      <ReactQueryDevtools initialIsOpen />
    </QueryClientProvider>
  );
}

function App() {
  const queryClient = useQueryClient();
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [views, setViews] = useState(['', 'fruit', 'grape']);

  return (
    <div className="App">
      <div>
        <button onClick={() => queryClient.invalidateQueries()}>
          Force Refetch All
        </button>
      </div>
      <br />
      <hr />
      {views.map((view, index) => (
        <div key={index}>
          <Todos initialFilter={view} setEditingIndex={setEditingIndex} />
          <br />
        </div>
      ))}
      <button onClick={() => setViews((old) => [...old, ''])}>
        Add Filter List
      </button>
      <hr />
      {editingIndex !== null ? (
        <>
          <EditTodo
            key={editingIndex}
            editingIndex={editingIndex}
            setEditingIndex={setEditingIndex}
          />
          <hr />
        </>
      ) : null}
      <AddTodo />
    </div>
  );
}

function Todos({
  initialFilter = '',
  setEditingIndex,
}: {
  initialFilter: string;
  setEditingIndex: Dispatch<SetStateAction<number | null>>;
}) {
  const [filter, setFilter] = useState(initialFilter);
  const { status, data, isFetching, error, failureCount, refetch } = useQuery(
    todosQueries.list(filter)
  );

  return (
    <div>
      <div>
        <label>
          Filter:{' '}
          <input
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          />
        </label>
      </div>
      {status === 'pending' ? (
        <span>Loading... (Attempt: {failureCount + 1})</span>
      ) : status === 'error' ? (
        <span>
          Error: {error.message}
          <br />
          <button onClick={() => refetch()}>Retry</button>
        </span>
      ) : (
        <>
          <ul>
            {data.map((todo) => (
              <li key={todo.id}>
                {todo.name}{' '}
                <button onClick={() => setEditingIndex(todo.id)}>Edit</button>
              </li>
            ))}
          </ul>
          <div>
            {isFetching ? (
              <span>
                Background Refreshing... (Attempt: {failureCount + 1})
              </span>
            ) : (
              <span>&nbsp;</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function EditTodo({
  editingIndex,
  setEditingIndex,
}: {
  editingIndex: number;
  setEditingIndex: Dispatch<SetStateAction<number | null>>;
}) {
  const queryClient = useQueryClient();
  const { status, data, isFetching, failureCount, refetch } = useQuery(
    todosQueries.detail(editingIndex)
  );
  const [draft, setDraft] = useState<Partial<Omit<Todo, 'id'>>>({});

  const saveMutation = useMutation({
    ...todosMutations.update(),
    onSuccess: (todo) => {
      queryClient.invalidateQueries({ queryKey: todosQueries.lists() });
      queryClient.setQueryData(
        todosQueries.detail(editingIndex).queryKey,
        todo
      );
      setDraft({});
    },
  });

  const disableEditSave =
    status === 'pending' || saveMutation.status === 'pending';

  return (
    <div>
      <div>
        {data ? (
          <>
            <button onClick={() => setEditingIndex(null)}>Back</button> Editing
            Todo "{data.name}" (#{editingIndex})
          </>
        ) : null}
      </div>
      {status === 'pending' ? (
        <span>Loading... (Attempt: {failureCount + 1})</span>
      ) : status === 'error' ? (
        <span>
          Error! <button onClick={() => refetch()}>Retry</button>
        </span>
      ) : (
        <>
          <label>
            Name:{' '}
            <input
              value={draft.name ?? data.name}
              onChange={(event) =>
                setDraft((old) => ({ ...old, name: event.target.value }))
              }
              disabled={disableEditSave}
            />
          </label>
          <label>
            Notes:{' '}
            <input
              value={draft.notes ?? data.notes}
              onChange={(event) =>
                setDraft((old) => ({ ...old, notes: event.target.value }))
              }
              disabled={disableEditSave}
            />
          </label>
          <div>
            <button
              onClick={() => saveMutation.mutate({ ...data, ...draft })}
              disabled={disableEditSave}
            >
              Save
            </button>
          </div>
          <div>
            {saveMutation.status === 'pending'
              ? 'Saving...'
              : saveMutation.status === 'error'
                ? saveMutation.error.message
                : saveMutation.status === 'success'
                  ? 'Saved!'
                  : null}
          </div>
          <div>
            {isFetching ? (
              <span>
                Background Refreshing... (Attempt: {failureCount + 1})
              </span>
            ) : (
              <span>&nbsp;</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function AddTodo() {
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const addMutation = useMutation({
    ...todosMutations.create(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: todosQueries.lists() });
    },
  });

  return (
    <div>
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        disabled={addMutation.status === 'pending'}
      />
      <button
        onClick={() => {
          addMutation.mutate({ name, notes: 'These are some notes' });
        }}
        disabled={addMutation.status === 'pending' || !name}
      >
        Add Todo
      </button>
      <div>
        {addMutation.status === 'pending'
          ? 'Saving...'
          : addMutation.status === 'error'
            ? addMutation.error.message
            : addMutation.status === 'success'
              ? 'Saved!'
              : null}
      </div>
    </div>
  );
}

export default Root;
