import * as React from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";

export default function BoxBasic() {
  return (
    <main>
      <Box component="section" className="border border-gray-800 m-5 text-center">
        <h1 className="text-3xl text-violet-950">Stock Management v1.0</h1>
        <ul>
          <li><a href="fin/product">Products</a></li>
          <li><a href="fin/category">Category</a></li>
        </ul>
        
      </Box>
      <Box component="section" className="border border-gray-800 m-5 text-center">
        <h1 className="text-3xl text-violet-950">Customer Management</h1>
        <ul>
          <li><a href="fin/customer">Customers</a></li>
        </ul>
        
      </Box>
    </main>
  );
}
