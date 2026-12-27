import { opportunities } from "../../../lib/demo";
export function GET(request: Request) {
  const country = new URL(request.url).searchParams.get("country");
  return Response.json(
    {
      mode: "demo",
      currency: "EUR",
      taxTreatment: "All prices hypothetical and excluding VAT",
      data: opportunities.filter(
        (o) => !country || o.market.country === country,
      ),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
