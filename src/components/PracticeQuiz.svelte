<script lang="ts">
  import { onMount } from "svelte";
  import { fade } from "svelte/transition";

  // questionType: (1) Fill in the blank; (2) Multiple choice
  interface Question {
    text: string;
    correctAnswers: string[];
    questionType: number;
    answerDetail: string;
    choices?: string[];
  }

  let {
    dataUrl,
    isShuffled = false,
  }: { dataUrl: string; isShuffled: boolean } = $props();
  let questions: Question[] = $state([]);
  let currentQuestion: Question | null = $state(null);
  let currentQuestionIndex = $state(0);
  let submittedAnswer = $state("");
  let isQuestionComplete = $state(false);
  let isCorrectOnFirstTry = $state(true);
  let practiceEnded = $state(false);
  let questionsAnswered = $state(0);
  let score = $state(0);
  let responseHTML = $state("<p>&nbsp;</p>");
  let isLoading = $state(true);
  let loadError = $state("");
  let allQuestionsComplete = $derived(questionsAnswered === questions.length);

  onMount(() => {
    fetch(dataUrl)
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Quiz data returned ${res.status}.`);
        }

        return res.json();
      })
      .then((data) => {
        questions = data;
        if (isShuffled) {
          for (let i = questions.length - 1; i > 0; i--) {
            let j = Math.floor(Math.random() * (i + 1));

            if (i != j) {
              let temp = questions[i];
              questions[i] = questions[j];
              questions[j] = temp;
            }
          }

          for (const question of questions) {
            if (question.choices) {
              for (let i = question.choices.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [question.choices[i], question.choices[j]] = [
                  question.choices[j],
                  question.choices[i],
                ];
              }
            }
          }
        }
      })
      .catch(() => {
        loadError = "The quiz could not be loaded. Refresh the page and try again.";
      })
      .finally(() => {
        isLoading = false;
      });
  });

  function submitAnswer() {
    if (!currentQuestion || submittedAnswer == "") return;

    if (currentQuestion.correctAnswers.includes(submittedAnswer)) {
      responseHTML = currentQuestion.answerDetail;
      isQuestionComplete = true;
      questionsAnswered++;

      if (isCorrectOnFirstTry) score++;
    } else {
      responseHTML = "Try again!";
      isCorrectOnFirstTry = false;
    }
  }

  function beginNextQuestion() {
    currentQuestion = questions[++currentQuestionIndex];
    resetQuestionState();
  }

  function restartPractice() {
    score = 0;
    questionsAnswered = 0;
    currentQuestion = questions[0];
    currentQuestionIndex = 0;
    practiceEnded = false;
    resetQuestionState();
  }

  function resetQuestionState() {
    isQuestionComplete = false;
    responseHTML = "<p>&nbsp;</p>";
    submittedAnswer = "";
    isCorrectOnFirstTry = true;
  }

  function beginPractice() {
    if (questions.length === 0) return;
    currentQuestion = questions[0];
  }

  function handleAnswerKeydown(event: KeyboardEvent) {
    if (event.key === "Enter") {
      submitAnswer();
    }
  }
</script>

<section>
  {#if practiceEnded}
    <div class="card">
      <div class="card-header"><p class="h5">&nbsp;</p></div>
      <div class="card-body">
        <p class="text-center">First-try score: {score}/{questions.length}</p>
      </div>
      <div class="card-footer">
        <button class="btn btn-outline-primary" onclick={restartPractice}>
          Restart Practice
        </button>
      </div>
    </div>
  {:else if currentQuestion}
    <div class="card" in:fade>
      <div class="card-header">
        <p class="small text-secondary mb-1">
          Question {currentQuestionIndex + 1} of {questions.length}
        </p>
        <p class="h5 mb-0">
          {@html currentQuestion.text}
        </p>
      </div>
      <div class="card-body">
        {#if currentQuestion.questionType == 1}
          <label class="form-label" for="answer">Answer: </label>
          <input
            id="answer"
            class="form-control"
            bind:value={submittedAnswer}
            onkeydown={handleAnswerKeydown}
          />
        {:else}
          {#each currentQuestion.choices ?? [] as choice, index}
            <div class="form-check my-2">
              <input
                type="radio"
                name="choices"
                id={`choice-${currentQuestionIndex}-${index}`}
                class="form-check-input"
                value={choice}
                bind:group={submittedAnswer}
              />
              <label class="form-check-label" for={`choice-${currentQuestionIndex}-${index}`}
                >{@html choice}</label
              >
            </div>
          {/each}
        {/if}
        <div class="text-sn-theme" aria-live="polite">{@html responseHTML}</div>
        <p>First-try score: {score}/{questions.length}</p>
      </div>
      <div class="card-footer">
        {#if allQuestionsComplete}
          <button
            class="btn btn-outline-primary"
            onclick={() => {
              practiceEnded = true;
            }}
          >
            End Practice
          </button>
        {:else if isQuestionComplete}
          <button class="btn btn-outline-primary" onclick={beginNextQuestion}>
            Next Question
          </button>
        {:else}
          <button class="btn btn-outline-primary" onclick={submitAnswer}>
            Submit
          </button>
        {/if}
      </div>
    </div>
  {:else}
    <div class="card">
      <div class="card-header"><p class="h5">&nbsp;</p></div>
      <div class="card-body d-grid gap-2 my-5">
        {#if isLoading}
          <p class="text-center mb-0" aria-live="polite">Loading quiz…</p>
        {:else if loadError}
          <p class="text-center text-danger mb-0" role="alert">{loadError}</p>
        {:else}
          <button class="btn btn-outline-primary" onclick={beginPractice}>
            Begin Practice
          </button>
        {/if}
      </div>
      <div class="card-footer"><p class="h5">&nbsp;</p></div>
    </div>
  {/if}
</section>

<style>
  input[type="radio"] {
    vertical-align: middle;
  }
</style>
