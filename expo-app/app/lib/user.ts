const api = process.env.NEXT_PUBLIC_API_URL!;

export async function getUsers() {
  // if (api === undefined) {
  //   throw new Error("API URL is not defined");
  // }
  const res = await fetch(
    `https://probable-guacamole-alpha.vercel.app/api/user`,
  );
  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
}

export async function getUser(id: string) {
  // if (api === undefined) {
  //   throw new Error("API URL is not defined");
  // }
  const res = await fetch(
    `https://probable-guacamole-alpha.vercel.app/api/user/${id}`,
  );
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("User not found");
    }
    throw new Error("Failed to fetch user");
  }

  return res.json();
}

export async function postUser(request: {
  id: string;
  email: string;
  userName: string;
}) {
  try {
    console.log("Posting User");
    console.log("POST PAYLOAD:", request);

    const res = await fetch(
      "https://probable-guacamole-alpha.vercel.app/api/user",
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

export async function patchUser(
  request: {
    fName: String;
    lName: String;
    profileImg: String;
    bannerImg: String;
  },
  id: string,
) {
  // if (api === undefined) {
  //   throw new Error("API URL is not defined");
  // }
  try {
    const res = await fetch(
      `https://probable-guacamole-alpha.vercel.app/api/user/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      },
    );
    if (!res.ok) {
      if (res.status === 404) {
        throw new Error("User not found");
      }
      throw new Error("Failed to fetch user");
    }
    const data = await res.json();

    return data;
  } catch (err) {
    console.log("PATCH USER ERROR:", err);
    throw err;
  }
}
