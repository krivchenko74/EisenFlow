import { useEffect, useState } from 'react';
import styled from 'styled-components';
import * as Popover from '@radix-ui/react-popover';
import { useTimerStore } from '../../features/pomodoro-timer/model/timerStore';
import { Ellipsis, Plus, Settings, Play, Trash2 } from 'lucide-react';
import { useThemeMode } from '../../app/providers/theme/useThemeMode';
import {
  Button,
  Checkbox,
  DateBadge,
  Modal,
  TagBadge,
  Input,
  Select,
  KeyHint,
  Switch,
} from '../../shared/ui/primitives/index';
import { useDeleteTask, useTasks, useUpdateTask } from '../../entities/task/queries';
import type { Quadrant } from '../../app/providers/theme/entities/task/model';
import { QuickAddTask } from '../../features/quick-add-task/QuickAddTask';
import type { Task } from '../../app/providers/theme/entities/task/model';
import { usePomodoroTimer } from '../../features/pomodoro-timer/usePomodoroTimer';
import { PomodoroTimerWidget } from '../../features/pomodoro-timer/PomodoroTimerWidget';

const Page = styled.div`
  max-width: 1180px;
  margin: auto;
  padding: 0 clamp(12px, 3vw, 28px);
  @media (max-width: 700px) {
    padding-bottom: 84px;
  }
`;

const Header = styled.header`
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid ${({ theme }) => theme.colors.border};
`;

const Logo = styled.div`
  font-size: 16px;
  font-weight: 650;
`;

const Actions = styled.div`
  display: flex;
  gap: 5px;
`;

const Layout = styled.div`
  display: block;
  padding-top: 24px;
`;

const Top = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  margin-bottom: 20px;
  min-width: 0;
`;

const Grid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  @media (max-width: 700px) {
    grid-template-columns: 1fr;
    gap: 10px;
  }
`;

const Quad = styled.section`
  height: 360px;
  display: flex;
  flex-direction: column;
  padding: 15px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.surface};
  @media (max-width: 700px) {
    height: clamp(300px, 54vh, 360px);
  }
`;

const QHead = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
  font-size: 16px;
  line-height: 1.4;
  font-weight: 600;
  small {
    display: block;
    margin-top: 3px;
    color: ${({ theme }) => theme.colors.muted};
    font-size: 14px;
    font-weight: 450;
  }
`;

const Task = styled.div`
  display: flex;
  gap: 9px;
  padding: 11px 0;
  border-top: 1px solid ${({ theme }) => theme.colors.border};
  cursor: pointer;
  .title {
    font-size: 16px;
    line-height: 1.45;
    font-weight: 520;
  }
  &[data-completed='true'] {
    opacity: 0.52;
    .title {
      text-decoration: line-through;
      text-decoration-thickness: 1px;
    }
  }
  .meta {
    display: flex;
    gap: 5px;
    margin-top: 7px;
    overflow-x: auto;
    white-space: nowrap;
    scrollbar-width: none;
    &::-webkit-scrollbar {
      display: none;
    }
    > * {
      flex: 0 0 auto;
    }
  }
  .task-copy {
    flex: 1;
    min-width: 0;
    overflow: hidden;
  }
  .start-focus {
    opacity: 0;
    transition: opacity 150ms ease;
  }
  &:hover .start-focus,
  &:focus-within .start-focus {
    opacity: 1;
  }
  @media (hover: none) {
    .start-focus {
      opacity: 1;
    }
  }
  .title {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  &[data-completed='true'] .start-focus {
    display: none;
  }
`;

const EditFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 24px;
  .actions {
    display: flex;
    justify-content: flex-end;
    gap: 8px;
  }
`;

const QTitle = styled.span`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const TaskCount = styled.span`
  color: ${({ theme }) => theme.colors.muted};
  font-size: 13px;
  font-weight: 500;
`;

const MoreTasks = styled(Button)`
  width: fit-content;
  justify-content: flex-start;
  margin-top: auto;
  color: ${({ theme }) => theme.colors.muted};
`;

const ModalTaskList = styled.div`
  min-height: 0;
  flex: 1;
  overflow-y: auto;
  padding-right: 5px;
  overscroll-behavior: contain;
`;

const Empty = styled.div`
  flex: 1;
  min-height: 0;
  display: grid;
  place-items: center;
  min-height: 130px;
  border: 1px dashed ${({ theme }) => theme.colors.border};
  border-radius: 8px;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 14px;
`;

const Pop = styled(Popover.Content)`
  z-index: 30;
  width: 280px;
  padding: 15px;
  border: 1px solid ${({ theme }) => theme.colors.border};
  border-radius: 10px;
  background: ${({ theme }) => theme.colors.surface};
  color: ${({ theme }) => theme.colors.text};
  box-shadow: ${({ theme }) => theme.colors.shadow};
`;

const Setting = styled.label`
  display: flex;
  justify-content: space-between;
  align-items: center;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 12px;
  input {
    width: 62px;
    padding: 5px;
    border: 1px solid ${({ theme }) => theme.colors.border};
    border-radius: 6px;
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
  }
`;

const SettingsSection = styled.section`
  display: grid;
  gap: 12px;
  padding: 14px 0;
  & + & {
    border-top: 1px solid ${({ theme }) => theme.colors.border};
  }
`;

const SectionTitle = styled.h3`
  margin: 0;
  color: ${({ theme }) => theme.colors.text};
  font-size: 13px;
  font-weight: 650;
`;

const SettingSelect = styled.label`
  display: grid;
  gap: 7px;
  color: ${({ theme }) => theme.colors.muted};
  font-size: 13px;
`;

const EditForm = styled.div`
  display: grid;
  gap: 16px;
  margin-top: 20px;
`;

const Field = styled.label`
  display: grid;
  gap: 7px;
  color: ${({ theme }) => theme.colors.muted};
  font-size: ${({ theme }) => theme.typography.secondary};
  font-weight: 500;
  ${Input} {
    width: 100%;
  }
`;

const SECTION_TITLES = [
  'Срочно и важно',
  'Важно, не срочно',
  'Срочно, не важно',
  'Не срочно и не важно',
];

export function BoardPage() {
  const { mode, toggleMode } = useThemeMode();
  const { data: tasks = [], isLoading } = useTasks();
  const updateTask = useUpdateTask();
  const pomodoro = usePomodoroTimer();

  const work = useTimerStore((state) => state.workMinutes);
  const rest = useTimerStore((state) => state.breakMinutes);
  const setWork = useTimerStore((state) => state.setWorkMinutes);
  const setRest = useTimerStore((state) => state.setBreakMinutes);

  const [showCompleted, setShowCompleted] = useState(
    () => localStorage.getItem('showCompleted') !== 'false',
  );

  const [createOpen, setCreateOpen] = useState(false);
  const [createQuadrant, setCreateQuadrant] = useState<Quadrant | undefined>();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const editing =
        target?.isContentEditable ||
        ['INPUT', 'TEXTAREA', 'SELECT'].includes(target?.tagName ?? '');

      if (
        (event.code === 'KeyC' || ['c', 'с'].includes(event.key.toLowerCase())) &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        !editing
      ) {
        event.preventDefault();
        setCreateOpen(true);
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    localStorage.setItem('showCompleted', String(showCompleted));
  }, [showCompleted]);

  const quadrants: { tone: Quadrant; sub: string }[] = [
    { tone: 'do', sub: 'Сделать сейчас' },
    { tone: 'schedule', sub: 'Запланировать' },
    { tone: 'delegate', sub: 'Делегировать' },
    { tone: 'eliminate', sub: 'Сократить или убрать' },
  ];

  return (
    <Page>
      <Header>
        <Logo>EisenFlow</Logo>

        <Actions>
          <Popover.Root>
            <Popover.Trigger asChild>
              <Button $variant='ghost' $size='sm' $layout='icon' aria-label='Настройки'>
                <Settings size={16} />
              </Button>
            </Popover.Trigger>

            <Popover.Portal>
              <Pop side='bottom' align='end' sideOffset={8}>
                <strong style={{ fontSize: 16 }}>Настройки</strong>
                <SettingsSection>
                  <SectionTitle>Интерфейс</SectionTitle>
                  <SettingSelect>
                    Тема
                    <Select value={mode} onValueChange={(value) => value !== mode && toggleMode()}>
                      <Select.Trigger aria-label='Тема' style={{ fontSize: 12 }}>
                        <Select.Value />
                      </Select.Trigger>
                      <Select.Content>
                        <Select.Item value='light'>Светлая</Select.Item>
                        <Select.Item value='dark'>Тёмная</Select.Item>
                      </Select.Content>
                    </Select>
                  </SettingSelect>
                </SettingsSection>

                <SettingsSection>
                  <SectionTitle>Таймер</SectionTitle>
                  <Setting>
                    Работа (мин)
                    <input
                      type='number'
                      min='1'
                      value={work}
                      onChange={(e) => setWork(Number(e.target.value))}
                    />
                  </Setting>
                  <Setting>
                    Перерыв (мин)
                    <input
                      type='number'
                      min='1'
                      value={rest}
                      onChange={(e) => setRest(Number(e.target.value))}
                    />
                  </Setting>
                </SettingsSection>

                <SettingsSection>
                  <SectionTitle>Другое</SectionTitle>
                  <Setting>
                    <span>Показывать выполненные</span>
                    <Switch
                      checked={showCompleted}
                      onCheckedChange={setShowCompleted}
                      aria-label='Показывать выполненные задачи'
                    />
                  </Setting>
                </SettingsSection>
              </Pop>
            </Popover.Portal>
          </Popover.Root>
        </Actions>
      </Header>

      <Layout>
        <main>
          <Top>
            <PomodoroTimerWidget
              timer={pomodoro.timer}
              now={pomodoro.now}
              onPause={pomodoro.pauseOrResume}
              onReset={pomodoro.reset}
              onStop={pomodoro.stop}
            />

            <Button $variant='primary' $layout='icon-text' onClick={() => setCreateOpen(true)}>
              <KeyHint>C</KeyHint>
              Добавить
            </Button>
          </Top>

          <QuickAddTask
            open={createOpen}
            onOpenChange={(open) => {
              setCreateOpen(open);

              if (!open) setCreateQuadrant(undefined);
            }}
            defaultQuadrant={createQuadrant}
          />

          <Grid>
            {quadrants.map((q, i) => {
              const allItems = tasks
                .filter((task) => task.quadrant === q.tone)
                .sort((a, b) => {
                  if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);

                  if (a.completed && b.completed) {
                    return (b.completedAt ?? b.createdAt) - (a.completedAt ?? a.createdAt);
                  }

                  if (a.dueDate !== null && b.dueDate !== null) {
                    return a.dueDate - b.dueDate || a.createdAt - b.createdAt;
                  }

                  if (a.dueDate !== null) return -1;
                  if (b.dueDate !== null) return 1;

                  return b.createdAt - a.createdAt;
                });

              const today = new Date();

              const cardItems = showCompleted
                ? allItems.filter(
                    (task) =>
                      !task.completed ||
                      (task.completedAt !== null &&
                        task.completedAt !== undefined &&
                        new Date(task.completedAt).toDateString() === today.toDateString()),
                  )
                : allItems.filter((task) => !task.completed);

              const previewTasks = cardItems.slice(0, 3);

              const listItems = showCompleted
                ? allItems
                : allItems.filter((task) => !task.completed);

              const remainingCount = Math.max(0, listItems.length - previewTasks.length);

              return (
                <Quad key={q.tone}>
                  <QHead>
                    <span>
                      <QTitle>
                        {SECTION_TITLES[i]}
                        <TaskCount>{cardItems.length}</TaskCount>
                      </QTitle>

                      <small>{q.sub}</small>
                    </span>

                    <Button
                      $variant='ghost'
                      $size='sm'
                      $layout='icon'
                      aria-label={`Добавить в квадрант: ${SECTION_TITLES[i]}`}
                      onClick={() => {
                        setCreateQuadrant(q.tone);
                        setCreateOpen(true);
                      }}
                    >
                      <Plus size={17} />
                    </Button>
                  </QHead>

                  {isLoading ? (
                    <Empty>Загрузка задач…</Empty>
                  ) : cardItems.length ? (
                    <>
                      {previewTasks.map((task) => (
                        <TaskRow
                          key={task.id}
                          task={task}
                          onToggle={(completed) => {
                            updateTask.mutate({
                              ...task,
                              completed,
                              completedAt: completed ? Date.now() : null,
                            });
                            if (completed) pomodoro.stopIfTaskCompleted(task.id);
                          }}
                          onStart={(task) => pomodoro.start(task, work, rest)}
                        />
                      ))}
                      {remainingCount > 0 && (
                        <Modal>
                          <Modal.Trigger asChild>
                            <MoreTasks $variant='ghost' $layout='icon-text' $size='sm'>
                              <Ellipsis size={15} /> Ещё {remainingCount}{' '}
                              {remainingCount === 1
                                ? 'задача'
                                : remainingCount < 5
                                  ? 'задачи'
                                  : 'задач'}
                            </MoreTasks>
                          </Modal.Trigger>

                          <Modal.Content
                            aria-describedby={`quadrant-list-${q.tone}`}
                            style={{
                              maxHeight: 'min(80vh, 700px)',
                              display: 'flex',
                              flexDirection: 'column',
                              overflow: 'hidden',
                            }}
                          >
                            <Modal.Header>
                              <Modal.Title style={{ fontSize: 20, fontWeight: 600 }}>
                                {SECTION_TITLES[i]}
                              </Modal.Title>
                              <Modal.Description
                                id={`quadrant-list-${q.tone}`}
                                style={{ color: 'inherit' }}
                              >
                                Все задачи этого квадранта
                              </Modal.Description>
                            </Modal.Header>

                            <ModalTaskList>
                              {listItems.map((task) => (
                                <TaskRow
                                  key={task.id}
                                  task={task}
                                  nested
                                  onToggle={(completed) => {
                                    updateTask.mutate({
                                      ...task,
                                      completed,
                                      completedAt: completed ? Date.now() : null,
                                    });
                                    if (completed) pomodoro.stopIfTaskCompleted(task.id);
                                  }}
                                  onStart={(task) => pomodoro.start(task, work, rest)}
                                />
                              ))}
                            </ModalTaskList>
                          </Modal.Content>
                        </Modal>
                      )}
                    </>
                  ) : (
                    <Empty>Пока нет задач</Empty>
                  )}
                </Quad>
              );
            })}
          </Grid>
        </main>
      </Layout>
    </Page>
  );
}

function TaskRow({
  task,
  onToggle,
  onStart,
  nested = false,
}: {
  task: Task;
  onToggle: (completed: boolean) => void;
  onStart: (task: Task) => void;
  nested?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [tags, setTags] = useState(task.tags.join(', '));
  const [quadrant, setQuadrant] = useState(task.quadrant);
  const [dueDate, setDueDate] = useState(
    task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '',
  );

  const update = useUpdateTask();
  const remove = useDeleteTask();

  const save = () => {
    const parsedDate = dueDate ? new Date(dueDate).getTime() : null;

    update.mutate({
      ...task,
      title: title.trim(),
      tags: tags
        .split(',')
        .map((tag) => tag.trim())
        .filter(Boolean),
      quadrant,
      dueDate: parsedDate,
    });

    setEditing(false);
  };

  return (
    <Task
      data-completed={task.completed}
      onClick={(event) => {
        if ((event.target as HTMLElement).closest('button,input,select')) return;
        setTitle(task.title);
        setTags(task.tags.join(', '));
        setQuadrant(task.quadrant);
        setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().slice(0, 16) : '');
        setEditing(true);
      }}
    >
      <Checkbox
        checked={task.completed}
        onClick={(event) => event.stopPropagation()}
        onCheckedChange={(checked) => onToggle(checked === true)}
        aria-label={`Завершить: ${task.title}`}
      />
      <div className='task-copy'>
        <div className='title'>{task.title}</div>
        <div className='meta'>
          {task.dueDate && (
            <DateBadge>
              {new Date(task.dueDate).toLocaleDateString('ru-RU')}
              {(new Date(task.dueDate).getHours() !== 23 ||
                new Date(task.dueDate).getMinutes() !== 59) &&
                ` ${new Date(task.dueDate).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`}
            </DateBadge>
          )}
          {task.tags.map((tag) => (
            <TagBadge key={tag}>{tag}</TagBadge>
          ))}
        </div>
      </div>

      {!task.completed && (
        <Button
          className='start-focus'
          $variant='ghost'
          $size='sm'
          $layout='icon'
          aria-label={`Запустить Pomodoro: ${task.title}`}
          title='Запустить Pomodoro'
          onClick={(event) => {
            event.stopPropagation();
            onStart(task);
          }}
        >
          <Play size={15} />
        </Button>
      )}

      <Modal open={editing} onOpenChange={setEditing}>
        <Modal.Content $nested={nested}>
          <Modal.Header>
            <Modal.Title style={{ fontSize: 20, fontWeight: 600 }}>Изменить задачу</Modal.Title>
          </Modal.Header>

          <EditForm>
            <Field>
              Название
              <Input value={title} onChange={(event) => setTitle(event.target.value)} />
            </Field>

            <Field>
              Теги
              <Input
                value={tags}
                onChange={(event) => setTags(event.target.value)}
                placeholder='через запятую'
              />
            </Field>

            <Field>
              Квадрант
              <Select value={quadrant} onValueChange={(value) => setQuadrant(value as Quadrant)}>
                <Select.Trigger aria-label='Квадрант'>
                  <Select.Value />
                </Select.Trigger>
                <Select.Content>
                  <Select.Item value='do'>Срочно и важно</Select.Item>
                  <Select.Item value='schedule'>Важно, не срочно</Select.Item>
                  <Select.Item value='delegate'>Срочно, не важно</Select.Item>
                  <Select.Item value='eliminate'>Не срочно и не важно</Select.Item>
                </Select.Content>
              </Select>
            </Field>

            <Field>
              Срок
              <Input
                type='datetime-local'
                value={dueDate}
                onChange={(event) => setDueDate(event.target.value)}
              />
            </Field>
          </EditForm>

          <EditFooter>
            <Button
              $variant='danger'
              disabled={remove.isPending}
              $layout='icon-text'
              onClick={() => {
                remove.mutate(task.id);
                setEditing(false);
              }}
            >
              <Trash2 size={12} />
              Удалить
            </Button>

            <div className='actions'>
              <Modal.Close asChild>
                <Button $variant='ghost'>Отмена</Button>
              </Modal.Close>

              <Button
                $variant='primary'
                disabled={!title.trim() || update.isPending}
                onClick={save}
              >
                Сохранить
              </Button>
            </div>
          </EditFooter>
        </Modal.Content>
      </Modal>
    </Task>
  );
}
