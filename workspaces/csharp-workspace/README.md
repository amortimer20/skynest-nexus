# C# Workspace Candidate

This is the prototype workspace for AP Computer Science Principles with C# and
Raylib. Open this folder in VS Code with **File > Open Folder**. Open the folder
itself, not a file inside it, so the settings in `.vscode/` apply.

## What to install

Install the **.NET 10 SDK** from
[dotnet.microsoft.com](https://dotnet.microsoft.com/download/dotnet/10.0). The
runtime alone is not enough; the installer must say **SDK**.

VS Code will offer to install three recommended extensions the first time you
open this folder. Accept all three. They provide the Run button, C# error
checking, autocomplete, and file icons.

Raylib does not need a separate installer. This workspace contains the pinned
Raylib-cs package used by the course, including its Windows, macOS, and Linux
native libraries. Once the .NET SDK is installed, the workspace can run without
an internet connection.

## Running a program

Open `Program.cs` in any activity folder and press the **Run** button (the
triangle at the top right). Output appears in the terminal panel at the bottom.
Game programs also open a separate window.

Each activity is a .NET 10 **file-based app**. The editable program and its
build configuration live together in one `Program.cs`; there is no project file
to manage. Build files are cached outside the workspace, so running a program
does not fill its folder with `bin` and `obj` directories.

The workspace-level `Directory.Build.props` file turns off Native AOT
publishing. Do not edit it. Classroom programs run through the installed .NET
SDK, which avoids downloading platform-specific compiler packages.

## The two templates

Copy one of these folders to start a new activity, then rename the copy.

**`template-console`** contains an ordinary C# program that runs from top to
bottom and then ends. No window opens.

**`template-game`** opens a Raylib window and runs a game loop until you press
Escape or close the window.

Game programs begin with this package directive:

```csharp
#:package Raylib-cs@8.0.0
```

Do not change or remove that line. It selects the exact Raylib-cs version used
by the course. Everything below it is ordinary C#.

## Prototype programs

The `examples` folder is a small vertical slice used to test the proposed
course stack:

1. console input, variables, arithmetic, and output;
2. a game loop with motion and decisions;
3. lists and traversal;
4. a procedure with parameters, selection, and iteration; and
5. a small Dodger game; and
6. a bonus terminal UI built with Spectre.Console.

These examples are validation material, not the final activity sequence.

## Bonus terminal projects

Spectre.Console 0.57.2 is included for later bonus projects. A program that
uses it begins with this package directive:

```csharp
#:package Spectre.Console@0.57.2
```

The package and its required `Spectre.Console.Ansi` companion are both in the
local package feed, so terminal UI programs also restore without internet
access. Ordinary console programs do not need the directive or the package.

## When something looks broken

**No Run button.** Open the Extensions panel, type `@recommended`, and install
the listed extensions.

**The `dotnet` command was not found.** Install the .NET 10 SDK, then close and
reopen VS Code so it receives the updated system path.

**The terminal says that no .NET SDKs were found.** Only the runtime is
installed. Return to the .NET download page and choose the SDK installer.

**The program will not stop.** Click the trash-can button at the top of the
terminal panel. Its tooltip says **Kill Terminal**.

**A game window opens and immediately closes.** Read the terminal. C# reports
the file name and line number where the program failed.
