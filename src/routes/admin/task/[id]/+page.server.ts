import { remult } from "remult";
import { Task } from "../../../../shared/entities/Task";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const item = await remult.repo(Task).findFirst({
    id: params.id as string,
  });
  return { item };
};

export const actions: Actions = {
  update: async ({ request, params }) => {
    const data = await request.formData();
    await remult.repo(Task).update(params.id as string, {
      title: data.get("title") as string,
    description: data.get("description") as string,
    completed: data.get("completed") === "on"
    });
  },
  delete: async ({ params }) => {
    await remult.repo(Task).delete(params.id as string);
  },
};
