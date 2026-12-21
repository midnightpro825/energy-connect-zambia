import {publish} from '../../publish';
export const dynamic='force-dynamic';
export function GET(request:Request){return publish(request)}
