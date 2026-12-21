import { useEffect, useRef, useState } from 'react';
import styled from 'styled-components';
import { useCreateTask } from '../../entities/task/queries';
import { Badge, Button, DateBadge, Input, Modal, TagBadge } from '../../shared/ui/primitives';
import { KeyHint } from '../../shared/ui/primitives/KeyHint';
import { parseTaskInput, parsedToTask } from './parseTaskInput';
import type { Quadrant } from '../../app/providers/theme/entities/task/model';

const Form = styled.form`
  display: grid;
  gap: 12px;
`;

const InputRow = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  ${Input} {
    border-radius: 1000px;
    padding: 12px 72px 12px 16px;
  }
`;

const EnterHint = styled.span`
  position: absolute;
  right: 11px;
  display: flex;
  align-items: center;
  gap: 5px;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 12px;
  pointer-events: none;
`;

const Preview = styled.div`
  display: flex;
  align-items: center;
  gap: 7px;
  flex-wrap: wrap;
  min-height: 22px;
`;

export function QuickAddTask({
  open,
  onOpenChange,
  defaultQuadrant,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultQuadrant?: Quadrant;
}) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const create = useCreateTask();
  const parsedBase = parseTaskInput(value);
  const parsed = defaultQuadrant ? { ...parsedBase, quadrant: defaultQuadrant } : parsedBase;
  useEffect(() => {
    if (open) requestAnimationFrame(() => inputRef.current?.focus());
  }, [open]);
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!parsed.title) return;
    await create.mutateAsync(parsedToTask(parsed));
    setValue('');
    onOpenChange(false);
  }
  const dateLabel = parsed.dueDate
    ? `${new Date(parsed.dueDate).toLocaleDateString('ru-RU')}${new Date(parsed.dueDate).getHours() !== 23 || new Date(parsed.dueDate).getMinutes() !== 59 ? ` ${new Date(parsed.dueDate).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}` : ''}`
    : null;
  return (
    <Modal open={open} onOpenChange={onOpenChange}>
      <Modal.Content aria-describedby='quick-add-description'>
        <Modal.Header>
          <Modal.Title style={{ fontSize: 20, fontWeight: 600 }}>Новая задача</Modal.Title>

          <Modal.Description id='quick-add-description' style={{ color: 'inherit' }}>
            Добавьте задачу и при необходимости укажите приоритет, теги и срок.
          </Modal.Description>
        </Modal.Header>

        <Form onSubmit={submit}>
          <InputRow>
            <Input
              ref={inputRef}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder='Название, !1, #тег, @сегодня 14:30'
              aria-label='Новая задача'
            />
            <EnterHint>
              Enter <KeyHint>↵</KeyHint>
            </EnterHint>
          </InputRow>

          <Preview>
            {parsed.tags.map((tag) => (
              <TagBadge key={tag}>{tag}</TagBadge>
            ))}
            <Badge $tone={parsed.quadrant}>
              {
                {
                  do: 'Срочно и важно',
                  schedule: 'Важно, не срочно',
                  delegate: 'Срочно, не важно',
                  eliminate: 'Не срочно и не важно',
                }[parsed.quadrant]
              }
            </Badge>

            {dateLabel && <DateBadge>{dateLabel}</DateBadge>}
          </Preview>

          <Modal.Footer>
            <Modal.Close asChild>
              <Button type='button' $variant='ghost'>
                Отмена
              </Button>
            </Modal.Close>

            <Button type='submit' $variant='primary' disabled={!parsed.title || create.isPending}>
              Создать
            </Button>
          </Modal.Footer>
        </Form>
      </Modal.Content>
    </Modal>
  );
}
