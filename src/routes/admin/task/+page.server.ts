import { remult } from "remult";
import { Task } from "../../../shared/entities/Task";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  const items = await remult.repo(Task).find();
  return { items };
};
