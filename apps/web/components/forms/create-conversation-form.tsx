"use client"

import { useEffect } from "react"
import { useForm } from "@tanstack/react-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { RiLoader4Line } from "@remixicon/react"
import {
  createConversationSchema,
  type CreateConversationDto,
} from "@repo/shared/schemas/dto/conversation.dto"
import { conversationMutations } from "@/lib/react-query/conversation/mutations"
import { getErrorMessage } from "@/lib/error-handler"
import { Button } from "@repo/ui/components/button"
import { Input } from "@repo/ui/components/input"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@repo/ui/components/field"

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CreateConversationFormProps {
  /** UUID of the repository this conversation belongs to. */
  repositoryId: string
  /** Called after the mutation succeeds so the parent can close the dialog. */
  onSuccess: () => void
  /** Notifies the parent when the mutation pending state changes. */
  onPendingChange?: (isPending: boolean) => void
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------
/**
 * Provides a form for creating a conversation associated with a repository.
 *
 * @param repositoryId - The repository to associate with the conversation.
 * @param onSuccess - Called after the conversation is created successfully.
 * @param onPendingChange - Called when the creation request's pending state changes.
 * @returns The conversation creation form.
 */
export function CreateConversationForm({
  repositoryId,
  onSuccess,
  onPendingChange,
}: CreateConversationFormProps) {
  const queryClient = useQueryClient()
  const mutation = useMutation(conversationMutations.create(queryClient))

  // Keep the parent (dialog) in sync with mutation pending state so it can
  // prevent dismissal while the request is in-flight.
  useEffect(() => {
    onPendingChange?.(mutation.isPending)
  }, [mutation.isPending, onPendingChange])

  const form = useForm({
    defaultValues: {
      title: undefined,
    } as CreateConversationDto,
    validators: {
      onSubmit: createConversationSchema,
    },
    onSubmit: async ({ value }) => {
      await mutation.mutateAsync({
        body: value,
        params: { repositoryId },
      })
      form.reset()
      onSuccess()
    },
  })

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        e.stopPropagation()
        mutation.reset() // Clear any previous server error
        void form.handleSubmit()
      }}
      noValidate
    >
      <div className="flex flex-col gap-4">
        {/* ---- Title field ---- */}
        <form.Field name="title">
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > 0}>
              <FieldLabel htmlFor="create-conversation-title">Title</FieldLabel>
              <Input
                id="create-conversation-title"
                autoFocus
                placeholder="e.g. Refactor auth module"
                value={field.state.value ?? ""}
                onChange={(e) =>
                  field.handleChange(e.target.value || undefined)
                }
                onBlur={field.handleBlur}
                disabled={mutation.isPending}
                aria-invalid={field.state.meta.errors.length > 0}
                aria-describedby="create-conversation-title-description"
              />
              <FieldDescription id="create-conversation-title-description">
                Give your conversation a descriptive title, or leave blank to
                create without one.
              </FieldDescription>
              {field.state.meta.errors.length > 0 && (
                <FieldError>
                  {typeof field.state.meta.errors[0] === "string"
                    ? field.state.meta.errors[0]
                    : field.state.meta.errors[0]?.message}
                </FieldError>
              )}
            </Field>
          )}
        </form.Field>

        {/* ---- Server error ---- */}
        {mutation.isError && (
          <FieldError>{getErrorMessage(mutation.error)}</FieldError>
        )}

        {/* ---- Actions ---- */}
        <div className="flex justify-end">
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? (
              <>
                <RiLoader4Line className="size-3.5 animate-spin" />
                Creating…
              </>
            ) : (
              "Create"
            )}
          </Button>
        </div>
      </div>
    </form>
  )
}
