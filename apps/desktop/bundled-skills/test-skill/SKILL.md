---
name: Hello World
description: A simple test skill that greets the user. Use when users want to verify that the skills system is working or just want a friendly hello.
command: /hello
---

# Hello World Test Skill

Welcome to your first Sonline Skill!

This skill is a demonstration of how you can extend the AI's capabilities with specialized knowledge, workflows, and tool integrations.

## What this Skill Does

When you type `/hello`, the agent uses this skill to:

1. Provide a warm, Sonline-themed greeting.
2. Briefly explain what "Skills" are in this application.
3. Confirm that the skills system is correctly configured and active.

## How it Works

Skills are defined by a `SKILL.md` file that contains:

- **Metadata**: Found in the YAML frontmatter at the top (name, description, command).
- **Instructions**: The markdown body that guides the AI's behavior when this skill is active.

## Example Usage

**User**: "/hello"
**Agent**: "Hello! I am the Sonline AI Agent, and I've successfully loaded the 'Hello World' test skill. This confirms that I can now use specialized workflows to help you with your tasks!"
