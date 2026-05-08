const api = process.env.NEXT_PUBLIC_API_URL!;

export async function getUsers() {
  const res = await fetch(`${api}/user`);
  if (!res.ok) {
    throw new Error("Failed to fetch users");
  }

  return res.json();
}

export async function getUser(id: string) {
  const res = await fetch(`${api}/user/${id}`);
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("User not found");
    }
    throw new Error("Failed to fetch user");
  }

  return res.json();
}

export async function getUserByEmail(email: string) {
  const res = await fetch(`${api}/user/email/${encodeURIComponent(email)}`);
  if (!res.ok) {
    if (res.status === 404) {
      throw new Error("User not found");
    }
    throw new Error("Failed to fetch user");
  }

  return res.json();
}
