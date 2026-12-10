import { db } from "@/lib/db";
(async()=>{const u=await db.user.findFirst({where:{calendarToken:{not:null}},select:{calendarToken:true}});console.log(u?.calendarToken);process.exit(0)})();
