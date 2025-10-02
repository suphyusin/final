import Customer from "@/models/Customer";

export async function GET(_request, { params }) {
  const customer = await Customer.findById(params.id);
  if (!customer) {
    return new Response("Customer not found", { status: 404 });
  }
  return Response.json(customer);
}

export async function DELETE(_request, { params }) {
  const deleted = await Customer.findByIdAndDelete(params.id);
  if (!deleted) {
    return new Response("Customer not found", { status: 404 });
  }
  return Response.json({ success: true });
}

export async function PUT(request, { params }) {
    try {
        const { id } = params;
        if (!id) {
            return Response.json({ error: "Customer ID is required" }, { status: 400 });
        }

        const updateData = await request.json();
        const customer = await Customer.findByIdAndUpdate(id, updateData, { new: true });

        if (!customer) {
            return Response.json({ error: "Customer not found" }, { status: 404 });
        }
        return Response.json(customer);
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}         