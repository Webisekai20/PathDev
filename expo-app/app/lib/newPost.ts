const api = process.env.NEXT_PUBLIC_API_URL!;

export async function postUser(request: {
  id: string;
  content: string;
}) {
  try {
    console.log("Posting User");
    console.log("POST PAYLOAD:", request);

    const res = await fetch(
      "https://probable-guacamole-alpha.vercel.app/api/post",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      },
    );

    const data = await res.json();

    return data;
  } catch (err) {
    console.log("POST USER ERROR:", err);
    throw err;
  }
}

