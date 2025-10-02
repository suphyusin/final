import Customer from "@/models/Customer";

export async function GET() {
  return Response.json(await Customer.find());
}

export async function POST(request) {  
    const body = await request.json();
    console.log(body)
    const customer = new Customer(body);
    await customer.save();
    return Response.json(customer);
}

export async function PUT(request) {
    try {
        const body = await request.json();
        const { _id, ...updateData } = body;

        if (!_id) {
            return Response.json({ error: "_id is required" }, { status: 400 });
        }

        const customer = await Customer.findByIdAndUpdate(_id, updateData, { new: true });

        if (!customer) {
            return Response.json({ error: "Customer not found" }, { status: 404 });
        }

        return Response.json(customer);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
export async function PATCH(request) {
    const body = await request.json();
    const { _id, ...updateData } = body;
    const customer = await Customer.findByIdAndUpdate(_id, updateData, { new: true });
    if (!customer) {
        return new Response("Customer not found", { status: 404 });
    }
    return Response.json(customer);
}