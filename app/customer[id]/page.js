"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

export default function CustomerDetailPage() {
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCustomer() {
      try {
        const res = await fetch(`/api/customer/${id}`);
        if (!res.ok) throw new Error("Not found");
        const data = await res.json();
        setCustomer(data);
      } catch {
        setCustomer(null);
      } finally {
        setLoading(false);
      }
    }
    fetchCustomer();
  }, [id]);

  if (loading) return <div className="p-4">Loading...</div>;
  if (!customer) return <div className="p-4 text-red-600">Customer not found.</div>;

  return (
    <main className="p-6 max-w-xl mx-auto space-y-4 border rounded">
      <h1 className="text-2xl font-bold mb-4">Customer Details</h1>
      <div><strong>Name:</strong> {customer.name}</div>
      <div><strong>Member #:</strong> {customer.member_number}</div>
      <div><strong>Date of Birth:</strong> {customer.dateOfBirth ? new Date(customer.dateOfBirth).toLocaleDateString() : ""}</div>
      <div><strong>Interest:</strong> {customer.interest}</div>
    </main>
  );
}