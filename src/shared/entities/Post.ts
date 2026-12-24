import { Entity, Fields } from "remult";

@Entity<Post>("posts", { allowApiCrud: true })
export class Post {
    @Fields.id({})
    id = "";
    @Fields.string({})
    title = "";
}
