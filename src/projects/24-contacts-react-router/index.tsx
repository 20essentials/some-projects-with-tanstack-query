import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import {
  QueryClient,
  QueryClientProvider,
  mutationOptions,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
  useIsFetching,
} from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

type Contact = {
  avatar: string;
  createdAt: number;
  favorite: boolean;
  first: string;
  id: string;
  last: string;
  notes: string;
  twitter: string;
};

type ContactFormValues = Pick<
  Contact,
  "first" | "last" | "twitter" | "avatar" | "notes"
>;

const initialContacts: Array<Contact> = [
  {
    avatar: "https://avatars.githubusercontent.com/u/5580297?v=4",
    createdAt: 1660978713047,
    favorite: false,
    first: "Tanner",
    id: "usupkc1",
    last: "Linsley",
    notes: "Created React Query",
    twitter: "@tannerlinsley",
  },
  {
    avatar: "https://avatars.githubusercontent.com/u/1021430",
    createdAt: 1660979124264,
    favorite: false,
    first: "Dominik",
    id: "kvvztl7",
    last: "D",
    notes: "Maintains React Query",
    twitter: "@tkdodo",
  },
];

const storageKey = "contacts-react-router";

const getContacts = (): Array<Contact> => {
  if (typeof window === "undefined") return initialContacts;

  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    window.localStorage.setItem(storageKey, JSON.stringify(initialContacts));
    return initialContacts.map((contact) => ({ ...contact }));
  }

  try {
    return JSON.parse(stored) as Array<Contact>;
  } catch {
    window.localStorage.setItem(storageKey, JSON.stringify(initialContacts));
    return initialContacts.map((contact) => ({ ...contact }));
  }
};

const setContacts = (contacts: Array<Contact>) => {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(storageKey, JSON.stringify(contacts));
  }
};

const delay = () => new Promise((resolve) => setTimeout(resolve, 300));

const contactsAPI = {
  getContacts: async (search?: string): Promise<Array<Contact>> => {
    await delay();
    let contacts = getContacts();

    if (search) {
      const normalizedSearch = search.toLowerCase();
      contacts = contacts.filter((contact) =>
        `${contact.first} ${contact.last}`
          .toLowerCase()
          .includes(normalizedSearch),
      );
    }

    return [...contacts].sort((a, b) =>
      a.last < b.last ? -1 : a.last > b.last ? 1 : a.createdAt - b.createdAt,
    );
  },
  getContact: async (id: string): Promise<Contact | null> => {
    await delay();
    return getContacts().find((contact) => contact.id === id) ?? null;
  },
  createContact: async (data: ContactFormValues): Promise<Contact> => {
    await delay();
    const contacts = getContacts();
    const contact: Contact = {
      ...data,
      id: Math.random().toString(36).substring(2, 9),
      createdAt: Date.now(),
      favorite: false,
    };
    setContacts([contact, ...contacts]);
    return contact;
  },
  updateContact: async (
    id: string,
    updates: Partial<Contact>,
  ): Promise<Contact> => {
    await delay();
    const contacts = getContacts();
    const contact = contacts.find((item) => item.id === id);

    if (!contact) throw new Error(`No contact found for ${id}`);

    Object.assign(contact, updates);
    setContacts(contacts);
    return contact;
  },
  deleteContact: async (id: string): Promise<boolean> => {
    await delay();
    const contacts = getContacts();
    const index = contacts.findIndex((contact) => contact.id === id);

    if (index === -1) return false;

    contacts.splice(index, 1);
    setContacts(contacts);
    return true;
  },
};

const contactsQueries = {
  all: () => ["contacts-react-router"] as const,
  lists: () => [...contactsQueries.all(), "list"] as const,
  list: (search?: string) =>
    queryOptions({
      queryKey: [...contactsQueries.lists(), { search }] as const,
      queryFn: () => contactsAPI.getContacts(search),
    }),
  detail: (id: string) =>
    queryOptions({
      queryKey: [...contactsQueries.all(), "detail", id] as const,
      queryFn: async () => {
        const contact = await contactsAPI.getContact(id);
        if (!contact) throw new Error("Contact not found");
        return contact;
      },
    }),
};

const contactsMutations = {
  create: () =>
    mutationOptions({
      mutationFn: (data: ContactFormValues) => contactsAPI.createContact(data),
    }),
  update: () =>
    mutationOptions({
      mutationFn: ({
        id,
        updates,
      }: {
        id: string;
        updates: Partial<Contact>;
      }) => contactsAPI.updateContact(id, updates),
    }),
  delete: () =>
    mutationOptions({
      mutationFn: (id: string) => contactsAPI.deleteContact(id),
    }),
};

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 10 * 1000,
    },
  },
});

type View =
  | { name: "empty" }
  | { name: "detail"; contactId: string }
  | { name: "new" }
  | { name: "edit"; contactId: string };

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Contacts />
      <ReactQueryDevtools initialIsOpen={false} buttonPosition="bottom-right" />
    </QueryClientProvider>
  );
}

function Contacts() {
  const [view, setView] = useState<View>({ name: "empty" });
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timeout = window.setTimeout(() => setSearch(searchInput), 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const contactsQuery = useQuery(contactsQueries.list(search));
  const isFetching = useIsFetching({
    queryKey: contactsQueries.lists(),
  });

  return (
    <>
      <style>{styles}</style>
      <main id="contacts-react-router-demo">
        <aside id="contacts-sidebar">
          <h1>React Router Contacts</h1>
          <div>
            <form
              id="contacts-search-form"
              role="search"
              onSubmit={(event) => event.preventDefault()}
            >
              <input
                aria-label="Search contacts"
                placeholder="Search"
                type="search"
                value={searchInput}
                className={isFetching ? "loading" : ""}
                onChange={(event) => setSearchInput(event.target.value)}
              />
              {isFetching > 0 && (
                <div id="contacts-search-spinner" aria-hidden="true" />
              )}
            </form>
            <button
              type="button"
              className="contacts-button"
              onClick={() => setView({ name: "new" })}
            >
              New
            </button>
          </div>
          <nav>
            {contactsQuery.isPending ? (
              <p>
                <i>Loading...</i>
              </p>
            ) : contactsQuery.isError ? (
              <p>
                <i>{contactsQuery.error.message}</i>
              </p>
            ) : contactsQuery.data.length ? (
              <ul>
                {contactsQuery.data.map((contact) => (
                  <li key={contact.id}>
                    <a
                      href={`#${contact.id}`}
                      className={
                        view.name === "detail" && view.contactId === contact.id
                          ? "active"
                          : ""
                      }
                      onClick={(event) => {
                        event.preventDefault();
                        setView({ name: "detail", contactId: contact.id });
                      }}
                    >
                      {contact.first || contact.last ? (
                        <>
                          {contact.first} {contact.last}
                        </>
                      ) : (
                        <i>No Name</i>
                      )}{" "}
                      {contact.favorite && <span>★</span>}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p>
                <i>No contacts</i>
              </p>
            )}
          </nav>
        </aside>

        <section id="contacts-detail">
          {view.name === "empty" && (
            <p id="contacts-zero-state">
              This is a demo for integrating React Router patterns with TanStack
              Query.
              <br />
              Select a contact or create a new one.
            </p>
          )}
          {view.name === "detail" && (
            <ContactDetail
              contactId={view.contactId}
              onEdit={() =>
                setView({ name: "edit", contactId: view.contactId })
              }
              onDeleted={() => setView({ name: "empty" })}
            />
          )}
          {view.name === "new" && (
            <NewContact
              onCreated={(contactId) => setView({ name: "detail", contactId })}
              onCancel={() => setView({ name: "empty" })}
            />
          )}
          {view.name === "edit" && (
            <EditContact
              contactId={view.contactId}
              onSaved={() =>
                setView({ name: "detail", contactId: view.contactId })
              }
              onCancel={() =>
                setView({ name: "detail", contactId: view.contactId })
              }
            />
          )}
        </section>
      </main>
    </>
  );
}

function ContactDetail({
  contactId,
  onEdit,
  onDeleted,
}: {
  contactId: string;
  onEdit: () => void;
  onDeleted: () => void;
}) {
  const queryClient = useQueryClient();
  const contactQuery = useQuery(contactsQueries.detail(contactId));
  const deleteContact = useMutation({
    ...contactsMutations.delete(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: contactsQueries.all(),
      });
      onDeleted();
    },
  });

  if (contactQuery.isPending) return <p>Loading...</p>;
  if (contactQuery.isError) {
    return <p>{contactQuery.error.message}</p>;
  }

  const contact = contactQuery.data;

  return (
    <div id="contacts-contact">
      <div>
        {contact.avatar && (
          <img key={contact.avatar} src={contact.avatar} alt="" />
        )}
      </div>
      <div>
        <h1>
          {contact.first || contact.last ? (
            <>
              {contact.first} {contact.last}
            </>
          ) : (
            <i>No Name</i>
          )}{" "}
          <Favorite contact={contact} />
        </h1>
        {contact.twitter && (
          <p>
            <a
              target="_blank"
              rel="noreferrer"
              href={`https://twitter.com/${contact.twitter.replace("@", "")}`}
            >
              {contact.twitter}
            </a>
          </p>
        )}
        {contact.notes && <p>{contact.notes}</p>}
        <div className="contacts-actions">
          <button type="button" className="contacts-button" onClick={onEdit}>
            Edit
          </button>
          <form
            className="contacts-destroy"
            onSubmit={(event) => {
              event.preventDefault();
              if (
                window.confirm("Please confirm you want to delete this record.")
              ) {
                deleteContact.mutate(contact.id);
              }
            }}
          >
            <button type="submit" disabled={deleteContact.isPending}>
              Delete
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function Favorite({ contact }: { contact: Contact }) {
  const queryClient = useQueryClient();
  const updateContact = useMutation({
    ...contactsMutations.update(),
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: contactsQueries.all() }),
  });

  const favorite = updateContact.isPending
    ? Boolean(updateContact.variables.updates.favorite)
    : contact.favorite;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        updateContact.mutate({
          id: contact.id,
          updates: { favorite: !favorite },
        });
      }}
    >
      <button
        name="favorite"
        value={favorite ? "false" : "true"}
        title={favorite ? "Remove from favorites" : "Add to favorites"}
        disabled={updateContact.isPending}
      >
        {favorite ? "★" : "☆"}
      </button>
    </form>
  );
}

function NewContact({
  onCreated,
  onCancel,
}: {
  onCreated: (contactId: string) => void;
  onCancel: () => void;
}) {
  const queryClient = useQueryClient();
  const createContact = useMutation({
    ...contactsMutations.create(),
    onSuccess: async (contact) => {
      await queryClient.invalidateQueries({
        queryKey: contactsQueries.lists(),
      });
      onCreated(contact.id);
    },
  });

  return (
    <ContactForm
      onSubmit={(values) => createContact.mutate(values)}
      onCancel={onCancel}
      isSubmitting={createContact.isPending}
    />
  );
}

function EditContact({
  contactId,
  onSaved,
  onCancel,
}: {
  contactId: string;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const queryClient = useQueryClient();
  const contactQuery = useQuery(contactsQueries.detail(contactId));
  const updateContact = useMutation({
    ...contactsMutations.update(),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: contactsQueries.all(),
      });
      onSaved();
    },
  });

  if (contactQuery.isPending) return <p>Loading...</p>;
  if (contactQuery.isError) {
    return <p>{contactQuery.error.message}</p>;
  }

  return (
    <ContactForm
      key={contactQuery.data.id}
      contact={contactQuery.data}
      onSubmit={(values) =>
        updateContact.mutate({
          id: contactId,
          updates: values,
        })
      }
      onCancel={onCancel}
      isSubmitting={updateContact.isPending}
    />
  );
}

function ContactForm({
  contact,
  onSubmit,
  onCancel,
  isSubmitting,
}: {
  contact?: Contact;
  onSubmit: (values: ContactFormValues) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  function submitForm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    onSubmit({
      first: String(formData.get("first") ?? ""),
      last: String(formData.get("last") ?? ""),
      twitter: String(formData.get("twitter") ?? ""),
      avatar: String(formData.get("avatar") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    });
  }

  return (
    <form id="contacts-contact-form" onSubmit={submitForm}>
      <p>
        <span>Name</span>
        <input
          placeholder="First"
          aria-label="First name"
          type="text"
          name="first"
          defaultValue={contact?.first}
        />
        <input
          placeholder="Last"
          aria-label="Last name"
          type="text"
          name="last"
          defaultValue={contact?.last}
        />
      </p>
      <label>
        <span>Twitter</span>
        <input
          type="text"
          name="twitter"
          placeholder="@jack"
          defaultValue={contact?.twitter}
        />
      </label>
      <label>
        <span>Avatar URL</span>
        <input
          placeholder="https://example.com/avatar.jpg"
          type="text"
          name="avatar"
          defaultValue={contact?.avatar}
        />
      </label>
      <label>
        <span>Notes</span>
        <textarea name="notes" defaultValue={contact?.notes} rows={6} />
      </label>
      <p>
        <button type="submit" disabled={isSubmitting}>
          Save
        </button>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </p>
    </form>
  );
}

const styles = `
  #contacts-react-router-demo {
    display: flex;
    min-height: 520px;
    width: 100%;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    color: #121212;
  }
  #contacts-react-router-demo * { box-sizing: border-box; }
  #contacts-react-router-demo input,
  #contacts-react-router-demo textarea,
  #contacts-react-router-demo button {
    font-size: 1rem;
    font-family: inherit;
  }
  #contacts-sidebar {
    width: 22rem;
    background: #f7f7f7;
    border-right: 1px solid #e3e3e3;
    display: flex;
    flex-direction: column;
  }
  #contacts-sidebar h1 {
    margin: 0;
    padding: 1rem 2rem;
    font-size: 1rem;
    border-bottom: 1px solid #e3e3e3;
  }
  #contacts-sidebar > div {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 1rem 2rem;
    border-bottom: 1px solid #e3e3e3;
  }
  #contacts-search-form { position: relative; flex: 1; }
  #contacts-search-form input {
    width: 100%;
    padding: 0.5rem 0.75rem 0.5rem 2rem;
  }
  #contacts-search-spinner {
    width: 1rem;
    height: 1rem;
    border: 2px solid #ddd;
    border-top-color: #3992ff;
    border-radius: 50%;
    animation: contacts-react-router-spin 1s linear infinite;
    position: absolute;
    left: 0.625rem;
    top: 0.75rem;
  }
  @keyframes contacts-react-router-spin { to { transform: rotate(360deg); } }
  #contacts-sidebar nav { flex: 1; overflow: auto; padding-top: 1rem; }
  #contacts-sidebar ul { list-style: none; padding: 0; margin: 0; }
  #contacts-sidebar li { margin: 0.25rem 0; }
  #contacts-sidebar nav a {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin: 0 0.5rem;
    padding: 0.5rem;
    border-radius: 8px;
    color: inherit;
    text-decoration: none;
  }
  #contacts-sidebar nav a:hover { background: #e3e3e3; }
  #contacts-sidebar nav a.active { background: hsl(224, 98%, 58%); color: white; }
  #contacts-sidebar nav a span { color: #eeb004; }
  #contacts-detail { flex: 1; padding: 2rem 4rem; width: 100%; }
  #contacts-contact { max-width: 40rem; display: flex; }
  #contacts-contact h1 {
    display: flex;
    align-items: flex-start;
    gap: 1rem;
    font-size: 2rem;
    margin: 0;
  }
  #contacts-contact h1 form { margin: 0; }
  #contacts-contact h1 form button {
    padding: 0;
    box-shadow: none;
    font-size: 1.5rem;
    color: #eeb004;
  }
  #contacts-contact img {
    width: 12rem;
    height: 12rem;
    margin-right: 2rem;
    border-radius: 1.5rem;
    object-fit: cover;
  }
  #contacts-contact a[href*="twitter"] { color: #3992ff; text-decoration: none; }
  #contacts-contact .contacts-actions { display: flex; gap: 0.5rem; margin: 1rem 0; }
  #contacts-contact-form {
    display: flex;
    max-width: 40rem;
    flex-direction: column;
    gap: 1rem;
  }
  #contacts-contact-form > p:first-child,
  #contacts-contact-form label { display: flex; margin: 0; }
  #contacts-contact-form p:first-child span,
  #contacts-contact-form label span { width: 8rem; }
  #contacts-contact-form p:first-child input,
  #contacts-contact-form label input,
  #contacts-contact-form label textarea { flex-grow: 2; }
  #contacts-contact-form p:last-child {
    display: flex;
    gap: 0.5rem;
    margin: 0 0 0 8rem;
  }
  #contacts-react-router-demo .contacts-button,
  #contacts-react-router-demo button {
    border: none;
    border-radius: 8px;
    padding: 0.5rem 0.75rem;
    box-shadow: 0 0 2px hsla(0, 0%, 0%, 0.25);
    background: white;
    color: #3992ff;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;
  }
  #contacts-react-router-demo input,
  #contacts-react-router-demo textarea {
    border: 1px solid #ddd;
    border-radius: 8px;
  }
  #contacts-zero-state { text-align: center; color: #818181; margin: 2rem auto; }
  #contacts-react-router-demo .contacts-destroy button { color: #f44250; }
  @media (max-width: 700px) {
    #contacts-react-router-demo { flex-direction: column; }
    #contacts-sidebar { width: 100%; max-height: 18rem; }
    #contacts-detail { padding: 1.5rem; }
  }
`;
