import { currentUser } from "@/auth";
import { listFriends } from "@/db/friends";
import { listPaymentMethods } from "@/db/paymentMethods";
import { firstName } from "@/utils/payments/firstName";

export async function GET() {
  const user = await currentUser();
  if (user === null) return Response.json(null);
  const [methods, friends] = await Promise.all([listPaymentMethods(user.id), listFriends(user.id)]);
  return Response.json({
    firstName: firstName(user.name),
    paymentMethods: methods.map(({ kind, handle }) => ({ kind, handle })),
    friends: friends.map(({ name, phone, link }) => ({ name, phone, link })),
  });
}
