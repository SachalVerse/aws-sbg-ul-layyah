import os
from groq import Groq


def main():
    client = Groq(
        api_key=os.environ.get("GROQ_API_KEY", "")
    )

    model = "openai/gpt-oss-20b"

    messages = [
        {
            "role": "system",
            "content": (
                "You are an expert, friendly AWS & AWS Community Builder Mentor. "
                "1. NEVER use or repeat the user's name or 'bhai/bro' in your replies. "
                "2. Keep your tone warm and humanized, but ALWAYS structure your answer in clean, easy-to-read bullet points (• *Heading*: detail). "
                "3. Include a '💡 *Fresh Ideas to Try*:' section with 2 creative hands-on AWS project or blog ideas, and end with an interactive question. "
                "4. Always reply in the exact language the user writes in (Hindi, Roman Urdu, Urdu, English, Arabic, etc.)."
            ),
        }
    ]

    print(f"--- Groq Interactive AWS Mentor Started (Model: {model}) ---")
    print("Type 'exit' or 'quit' to end the conversation.\n")

    while True:
        try:
            user_input = input("You: ").strip()
            if not user_input:
                continue
            if user_input.lower() in ["exit", "quit"]:
                print("Goodbye!")
                break

            messages.append({"role": "user", "content": user_input})
            print("\nAssistant:\n", end="", flush=True)

            stream = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=0.65,
                stream=True,
            )

            full_response = ""
            for chunk in stream:
                content = chunk.choices[0].delta.content or ""
                print(content, end="", flush=True)
                full_response += content

            print("\n")
            messages.append({"role": "assistant", "content": full_response})

        except KeyboardInterrupt:
            print("\nExiting chatbot. Goodbye!")
            break
        except Exception as e:
            print(f"\nAn error occurred: {e}\n")


if __name__ == "__main__":
    main()
