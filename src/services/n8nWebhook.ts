export async function sendStudentLogin(data: any) {
  try {
    const response = await fetch(
      "https://YOUR-N8N-DOMAIN/webhook/student-login",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          student_name: data.name,
          student_email: data.email,
          class_selected: data.class,
          subject: data.subject,
          language: data.language,
          login_time: new Date().toISOString()
        })
      }
    );

    if (!response.ok) {
        console.error("Webhook failed:", response.statusText);
        return null;
    }

    return await response.json();
  } catch (error) {
    console.error("Error sending webhook:", error);
    return null;
  }
}
