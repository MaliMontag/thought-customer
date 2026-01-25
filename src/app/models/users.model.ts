import { Thought } from "./thought.model";
import { Responses } from "./responses.model";
import { Likes } from "./likes.model";
export class Users {
    id!: number;
    userName!: string;
    password!: string;
    email!: string;
    image!: string;
    imagePath!: string;
    thoughtsList!: Thought[];
    responseList?: Responses[];
    likeList?: Likes[];
    roles!: string[];
    points!:number;
}