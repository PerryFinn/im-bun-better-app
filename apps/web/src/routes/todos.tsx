import { onlineManager, useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Ellipsis, Trash2 } from "lucide-react";
import {
  type ChangeEvent,
  type FormEvent,
  memo,
  type ReactNode,
  useCallback,
  useState,
  useSyncExternalStore,
} from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { queryClient } from "@/utils/api-client";
import {
  apiQueryKeys,
  createTodoMutationFn,
  deleteTodoMutationFn,
  todosQueryOptions,
  toggleTodoMutationFn,
} from "@/utils/api-query";

export const Route = createFileRoute("/todos")({
  component: TodosRoute,
});

const refreshTodos = () =>
  queryClient.invalidateQueries({ queryKey: apiQueryKeys.todos() });

type TodoItemProps = {
  completed: boolean;
  id: number;
  offline: boolean;
  text: string;
};

const TodoItem = memo(function TodoRow({
  completed,
  id,
  offline,
  text,
}: TodoItemProps) {
  const { isPending: toggling, mutate: toggleTodo } = useMutation({
    mutationFn: toggleTodoMutationFn,
    onError: () => toast.error("Couldn’t update this task. Try again."),
    onSuccess: refreshTodos,
  });
  const { isPending: deleting, mutate: deleteTodo } = useMutation({
    mutationFn: deleteTodoMutationFn,
    onError: () => toast.error("Couldn’t delete this task. Try again."),
    onSuccess: refreshTodos,
  });
  const pending = toggling || deleting;
  const handleDelete = useCallback(() => deleteTodo({ id }), [deleteTodo, id]);
  const handleToggle = useCallback(
    () => toggleTodo({ completed: !completed, id }),
    [completed, id, toggleTodo]
  );

  return (
    <li
      aria-busy={pending}
      className="flex min-h-14 items-center justify-between gap-2 rounded-md border p-2"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Checkbox
          checked={completed}
          disabled={offline || pending}
          id={`todo-${id}`}
          onCheckedChange={handleToggle}
        />
        <label
          className={cn("wrap-anywhere", completed && "line-through")}
          htmlFor={`todo-${id}`}
        >
          {text}
        </label>
      </div>
      <Button
        aria-label="Delete todo"
        disabled={offline || pending}
        onClick={handleDelete}
        size="icon"
        variant="ghost"
      >
        {pending ? <Ellipsis /> : <Trash2 />}
      </Button>
    </li>
  );
});

function TodosRoute() {
  const [newTodoText, setNewTodoText] = useState("");
  const online = useSyncExternalStore(onlineManager.subscribe, () =>
    onlineManager.isOnline()
  );
  const {
    data: todos,
    isError,
    isFetching,
  } = useQuery({
    ...todosQueryOptions(),
    retry: false,
  });
  const { isPending: adding, mutate: createTodo } = useMutation({
    mutationFn: createTodoMutationFn,
    onError: () => toast.error("Couldn’t add this task. Try again."),
    onSuccess: () => {
      setNewTodoText("");
      return refreshTodos();
    },
  });
  const canAdd =
    online && todos !== undefined && !adding && newTodoText.trim().length > 0;

  const handleAddTodo = useCallback(
    (event: FormEvent) => {
      event.preventDefault();
      if (canAdd) {
        createTodo({ text: newTodoText });
      }
    },
    [canAdd, createTodo, newTodoText]
  );
  const handleNewTodoTextChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) =>
      setNewTodoText(event.target.value),
    []
  );

  let status: ReactNode = "Manage your tasks efficiently";
  if (!online) {
    status = "You’re offline. Reconnect to save.";
  } else if (isError) {
    status = (
      <>
        {todos ? "Couldn’t refresh tasks." : "Couldn’t load tasks."}{" "}
        <Button
          className="h-auto p-0 underline"
          disabled={isFetching}
          onClick={refreshTodos}
          variant="link"
        >
          Retry
        </Button>
      </>
    );
  }

  let todoListContent: ReactNode;
  if (isFetching && todos === undefined) {
    todoListContent = (
      <div
        className="flex h-14 items-center gap-2 rounded-md border p-2"
        role="status"
      >
        <span className="sr-only">Loading tasks…</span>
        <Skeleton className="size-4 animate-none" />
        <Skeleton className="h-4 w-1/2 animate-none" />
        <Skeleton className="ml-auto size-9 animate-none" />
      </div>
    );
  } else if (todos?.length === 0 && online && !isError) {
    todoListContent = (
      <p className="py-4 text-center">No todos yet. Add one above!</p>
    );
  } else if (todos?.length) {
    todoListContent = (
      <ul className="space-y-2">
        {todos.map((todo) => (
          <TodoItem {...todo} key={todo.id} offline={!online} />
        ))}
      </ul>
    );
  }

  return (
    <div className="mx-auto w-full max-w-md min-w-0 py-10">
      <Card>
        <CardHeader>
          <CardTitle>Todo List</CardTitle>
          <CardDescription role="status">{status}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <form className="flex items-center gap-2" onSubmit={handleAddTodo}>
            <Input
              aria-label="New task"
              onChange={handleNewTodoTextChange}
              placeholder="Add a new task..."
              readOnly={adding}
              value={newTodoText}
            />
            <Button className="w-20 px-3" disabled={!canAdd} type="submit">
              {adding ? "Adding…" : "Add"}
            </Button>
          </form>

          {todoListContent}
        </CardContent>
      </Card>
    </div>
  );
}
