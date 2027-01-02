import { currentUser } from "@/auth";
import { listPaymentMethods } from "@/db/paymentMethods";
import { firstName } from "@/utils/payments/firstName";

export async function GET() {
  const user = await currentUser();
  if (user === null) return Response.json(null);
  const methods = await listPaymentMethods(user.id);
  return Response.json({
    firstName: firstName(user.name),
    paymentMethods: methods.map(({ kind, handle }) => ({ kind, handle })),
  });
}
