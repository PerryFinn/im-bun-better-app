import { getApi, unwrapOrThrow } from "./api-client";

export const apiQueryKeys = {
  health: () => ["api", "health"] as const,
  todos: () => ["api", "todos"] as const,
};

export const healthQueryOptions = () => ({
  queryFn: async () => unwrapOrThrow(await getApi().health.get()),
  queryKey: apiQueryKeys.health(),
});

export const todosQueryOptions = () => ({
  queryFn: async () => unwrapOrThrow(await getApi().todos.get()),
  queryKey: apiQueryKeys.todos(),
});

export const createTodoMutationFn = async (input: { text: string }) =>
  unwrapOrThrow(await getApi().todos.post(input));

export const toggleTodoMutationFn = async (input: {
  id: number;
  completed: boolean;
}) =>
  unwrapOrThrow(
    await getApi().todos({ id: input.id }).patch({
      completed: input.completed,
    })
  );

export const deleteTodoMutationFn = async (input: { id: number }) =>
  unwrapOrThrow(await getApi().todos({ id: input.id }).delete());
