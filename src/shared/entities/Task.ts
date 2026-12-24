import { Entity, Fields } from "remult";

@Entity<Task>("tasks", {
  allowApiCrud: true,
  allowApiRead: true,
})
export class Task {
  @Fields.string({ required: true })
  id = "";

  @Fields.string({ required: true, minLength: 1, maxLength: 100 })
  title = "";

  @Fields.string({ required: false })
  description = "";

  @Fields.boolean({ required: true, defaultValue: () => false })
  completed = false;

  @Fields.createdAt({ required: true })
  createdAt = new Date();
}
