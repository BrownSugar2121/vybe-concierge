"use client";
import { useState } from "react";

export default function Demo() {
  const [response, setResponse] = useState<any>(null);

  async function handleSubmit(e: any) {
    e.preventDefault();

    const formData = new FormData(e.target);

    const data = {
      tenant_id: "roofco",
      name: formData.get("name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      message: formData.get("message"),
    };

    const res = await fetch("/api/lead", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const json = await res.json();
    setResponse(json);
  }

  return (
    <div style={{ padding: "40px", fontFamily: "sans-serif" }}>
      <h1>⚡ Vybe AI Demo</h1>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: "10px", maxWidth: "400px" }}>
        <input name="name" placeholder="Name" required />
        <input name="email" placeholder="Email" required />
        <input name="phone" placeholder="Phone" required />
        <textarea name="message" placeholder="What service do you need?" required />
        <button type="submit">Submit</button>
      </form>

      {response && (
        <div style={{ marginTop: "30px" }}>
          <h3>Response:</h3>
          <pre>{JSON.stringify(response, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}
