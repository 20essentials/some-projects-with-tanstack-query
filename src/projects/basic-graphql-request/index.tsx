import {
  QueryClient,
  QueryClientProvider,
  queryOptions,
  useQuery,
  useQueryClient
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { gql, request } from 'graphql-request';
import { useState, type Dispatch, type SetStateAction } from 'react';

type Post = {
  id: string;
  title: string;
  body: string;
};

const endpoint = 'https://graphqlzero.almansi.me/api';

const postsAPI = {
  getPosts: async (): Promise<Array<Pick<Post, 'id' | 'title'>>> => {
    const {
      posts: { data }
    } = await request<{
      posts: { data: Array<Pick<Post, 'id' | 'title'>> };
    }>(
      endpoint,
      gql`
        query {
          posts {
            data {
              id
              title
            }
          }
        }
      `
    );
    return data;
  },
  getPost: async (postId: string): Promise<Post> => {
    const { post } = await request<{ post: Post }>(
      endpoint,
      gql`
        query Post($id: ID!) {
          post(id: $id) {
            id
            title
            body
          }
        }
      `,
      { id: postId }
    );

    return post;
  }
};

const postsQueries = {
  all: () => ['posts'] as const,
  list: () =>
    queryOptions({
      queryKey: [...postsQueries.all(), 'list'] as const,
      queryFn: () => postsAPI.getPosts()
    }),
  detail: (postId: string) =>
    queryOptions({
      queryKey: [...postsQueries.all(), 'detail', postId] as const,
      queryFn: () => postsAPI.getPost(postId)
    })
};

const queryClient = new QueryClient();

export default function App() {
  const [postId, setPostId] = useState<string | null>(null);

  return (
    <QueryClientProvider client={queryClient}>
      <p>
        As you visit the posts below, you will notice them in a loading state
        the first time you load them. However, after you return to this list and
        click on any posts you have already visited again, you will see them
        load instantly and background refresh right before your eyes!{' '}
        <strong>
          (You may need to throttle your network speed to simulate longer
          loading sequences)
        </strong>
      </p>
      {postId !== null ? (
        <Post postId={postId} setPostId={setPostId} />
      ) : (
        <Posts setPostId={setPostId} />
      )}
      <ReactQueryDevtools initialIsOpen />
    </QueryClientProvider>
  );
}

function Posts({
  setPostId
}: {
  setPostId: Dispatch<SetStateAction<string | null>>;
}) {
  const queryClient = useQueryClient();
  const { status, data, error, isFetching } = useQuery(postsQueries.list());

  return (
    <div>
      <h1>Posts</h1>
      <div>
        {status === 'pending' ? (
          'Loading...'
        ) : status === 'error' ? (
          <span>Error: {error.message}</span>
        ) : (
          <>
            <div>
              {data.map(post => (
                <p key={post.id}>
                  <a
                    onClick={() => setPostId(post.id)}
                    href="#"
                    style={
                      queryClient.getQueryData(
                        postsQueries.detail(post.id).queryKey
                      )
                        ? {
                            fontWeight: 'bold',
                            color: 'green'
                          }
                        : {}
                    }
                  >
                    {post.title}
                  </a>
                </p>
              ))}
            </div>
            <div>{isFetching ? 'Background Updating...' : ' '}</div>
          </>
        )}
      </div>
    </div>
  );
}

function Post({
  postId,
  setPostId
}: {
  postId: string;
  setPostId: Dispatch<SetStateAction<string | null>>;
}) {
  const { status, data, error, isFetching } = useQuery(
    postsQueries.detail(postId)
  );

  return (
    <div>
      <div>
        <a onClick={() => setPostId(null)} href="#">
          Back
        </a>
      </div>
      {status === 'pending' ? (
        'Loading...'
      ) : status === 'error' ? (
        <span>Error: {error.message}</span>
      ) : (
        <>
          <h1>{data.title}</h1>
          <div>
            <p>{data.body}</p>
          </div>
          <div>{isFetching ? 'Background Updating...' : ' '}</div>
        </>
      )}
    </div>
  );
}
