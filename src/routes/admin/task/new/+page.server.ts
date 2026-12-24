import { remult } from "remult";
import { Task } from "../../../../shared/entities/Task";
import type { Actions } from "./$types";

export const actions: Actions = {
  default: async ({ request }) => {
    const data = await request.formData();
    await remult.repo(Task).insert({
      title: data.get("title") as string,
    description: data.get("description") as string,
    completed: data.get("completed") === "on"
    });
  },
};
