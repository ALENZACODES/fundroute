import React, { useEffect, useRef, useState } from 'react';
import ForgeReconciler, {
  Box,
  Button,
  ButtonGroup,
  DatePicker,
  DynamicTable,
  ErrorMessage,
  Heading,
  Inline,
  Label,
  Link,
  List,
  ListItem,
  Lozenge,
  ProgressBar,
  SectionMessage,
  Select,
  Spinner,
  Stack,
  Strong,
  Tab,
  TabList,
  TabPanel,
  Tabs,
  Text,
  Textfield,
  User,
  useProductContext,
  xcss,
} from '@forge/react';
import { invoke } from '@forge/bridge';
import {
  allocationRows,
  blankCost,
  blankFund,
  comparisonText,
  deltaText,
  errorsFor,
  formatCents,
  friendlyDate,
  friendlyDateTime,
  fromDraft,
  fundRows,
  groupTitle,
  headline,
  outFromError,
  sameDraft,
  stateLabel,
  statusLabel,
  toDraft,
} from './view.js';

async function call(name, payload) {
  const res = await invoke(name, payload);
  if (!res?.ok) {
    const err = new Error(res?.error || 'Something went wrong.');
    err.details = res?.details;
    throw err;
  }
  return res.data;
}

const opt = (v) => ({ label: v, value: v });

const card = xcss({ borderRadius: 'border.radius', borderWidth: 'border.width', borderStyle: 'solid', borderColor: 'color.border' });
const narrow = xcss({ maxWidth: '400px' });

function Field({ id, label, error, children }) {
  return (
    <Stack space="space.050">
      <Label labelFor={id || ''}>{label}</Label>
      {children}
      {error ? <ErrorMessage>{error}</ErrorMessage> : null}
    </Stack>
  );
}

function CostsEditor({ draft, setDraft, categories, errors, disabled, limit, dateNotes, onUseDueDate }) {
  const update = (id, patch) => setDraft({ ...draft, costs: draft.costs.map((c) => (c.id === id ? { ...c, ...patch } : c)) });
  const remove = (id) => setDraft({ ...draft, costs: draft.costs.filter((c) => c.id !== id) });
  return (
    <Stack space="space.200">
      <Text>Each cost line is a planned expense, linked to the work item it belongs to.</Text>
      {draft.costs.map((c, i) => {
        const e = errorsFor(errors, `cost ${i + 1}`);
        const due = (dateNotes || []).find((n) => n.costId === c.id);
        return (
          <Box key={c.id} padding="space.150" backgroundColor="color.background.neutral.subtle" xcss={card}>
            <Inline space="space.150" shouldWrap alignBlock="start">
              <Field id={`cost-${c.id}`} label="Cost" error={e.label}>
                <Textfield id={`cost-${c.id}`} value={c.label} isDisabled={disabled} placeholder="Program coordinator wages" onChange={(ev) => update(c.id, { label: ev.target.value })} />
              </Field>
              <Field id={`work-item-${c.id}`} label="Work item" error={e.issueKey}>
                <Textfield id={`work-item-${c.id}`} value={c.issueKey} isDisabled={disabled} width={120} placeholder="FR-12" onChange={(ev) => update(c.id, { issueKey: ev.target.value })} />
              </Field>
              <Field id={`category-${c.id}`} label="Category" error={e.category}>
                <Select inputId={`category-${c.id}`} value={opt(c.category)} isDisabled={disabled} options={categories.map(opt)} onChange={(o) => update(c.id, { category: o?.value || '' })} />
              </Field>
              <Field id={`planned-date-${c.id}`} label="Planned date" error={e.date}>
                <DatePicker id={`planned-date-${c.id}`} value={c.date} isDisabled={disabled} onChange={(v) => update(c.id, { date: v })} />
              </Field>
              {due ? (
                <Box paddingBlockStart="space.300">
                  <Button appearance="subtle" isDisabled={disabled} onClick={() => onUseDueDate(c.id, due.dueDate)}>
                    {`Use due date (${friendlyDate(due.dueDate)})`}
                  </Button>
                </Box>
              ) : null}
              <Field id={`amount-cad-${c.id}`} label="Amount (CAD)" error={e.amount}>
                <Textfield id={`amount-cad-${c.id}`} value={c.amount} isDisabled={disabled} width={140} placeholder="12000" onChange={(ev) => update(c.id, { amount: ev.target.value })} />
              </Field>
              <Box paddingBlockStart="space.300">
                <Button appearance="subtle" isDisabled={disabled} onClick={() => remove(c.id)}>Remove</Button>
              </Box>
            </Inline>
          </Box>
        );
      })}
      <Inline space="space.100">
        <Button isDisabled={disabled || draft.costs.length >= limit} onClick={() => setDraft({ ...draft, costs: [...draft.costs, blankCost(draft)] })}>
          Add cost line
        </Button>
        <Text>{`${draft.costs.length} of ${limit}`}</Text>
      </Inline>
    </Stack>
  );
}

function FundsEditor({ draft, setDraft, categories, errors, disabled, limit }) {
  const update = (id, patch) => setDraft({ ...draft, funds: draft.funds.map((f) => (f.id === id ? { ...f, ...patch } : f)) });
  const remove = (id) => setDraft({ ...draft, funds: draft.funds.filter((f) => f.id !== id) });
  return (
    <Stack space="space.200">
      <Text>Each funding pot has an amount left to spend, the cost categories it may pay for, and the dates it covers. Enter the rules exactly as the funding agreement states them.</Text>
      {draft.funds.map((f, i) => {
        const e = errorsFor(errors, `fund ${i + 1}`);
        return (
          <Box key={f.id} padding="space.150" backgroundColor="color.background.neutral.subtle" xcss={card}>
            <Stack space="space.100">
              <Inline space="space.150" shouldWrap alignBlock="start">
                <Field id={`funding-pot-${f.id}`} label="Funding pot" error={e.name}>
                  <Textfield id={`funding-pot-${f.id}`} value={f.name} isDisabled={disabled} placeholder="City community grant" onChange={(ev) => update(f.id, { name: ev.target.value })} />
                </Field>
                <Field id={`left-to-spend-cad-${f.id}`} label="Left to spend (CAD)" error={e.available}>
                  <Textfield id={`left-to-spend-cad-${f.id}`} value={f.available} isDisabled={disabled} width={140} onChange={(ev) => update(f.id, { available: ev.target.value })} />
                </Field>
                <Field id={`first-eligible-date-${f.id}`} label="First eligible date" error={e.start}>
                  <DatePicker id={`first-eligible-date-${f.id}`} value={f.start} isDisabled={disabled} onChange={(v) => update(f.id, { start: v })} />
                </Field>
                <Field id={`last-eligible-date-${f.id}`} label="Last eligible date" error={e.end}>
                  <DatePicker id={`last-eligible-date-${f.id}`} value={f.end} isDisabled={disabled} onChange={(v) => update(f.id, { end: v })} />
                </Field>
                <Box paddingBlockStart="space.300">
                  <Button appearance="subtle" isDisabled={disabled} onClick={() => remove(f.id)}>Remove</Button>
                </Box>
              </Inline>
              <Field id={`may-pay-for-${f.id}`} label="May pay for" error={e.categories}>
                <Select inputId={`may-pay-for-${f.id}`} isMulti value={f.categories.map(opt)} isDisabled={disabled} options={categories.map(opt)} onChange={(os) => update(f.id, { categories: (os || []).map((o) => o.value) })} />
              </Field>
              <Field id={`where-the-rule-comes-from-optional-${f.id}`} label="Where the rule comes from (optional)">
                <Textfield id={`where-the-rule-comes-from-optional-${f.id}`} value={f.note} isDisabled={disabled} placeholder="Funding agreement, section 4" onChange={(ev) => update(f.id, { note: ev.target.value })} />
              </Field>
            </Stack>
          </Box>
        );
      })}
      <Inline space="space.100">
        <Button isDisabled={disabled || draft.funds.length >= limit} onClick={() => setDraft({ ...draft, funds: [...draft.funds, blankFund(draft)] })}>
          Add funding pot
        </Button>
        <Text>{`${draft.funds.length} of ${limit}`}</Text>
      </Inline>
    </Stack>
  );
}

function IssueLink({ siteUrl, issueKey }) {
  if (!issueKey) return <Text>none</Text>;
  return <Link href={`${siteUrl || ''}/browse/${issueKey}`}>{issueKey}</Link>;
}

function Result({ out, stale, siteUrl, canCreate, canEditCosts, followUps, onFollowUp, onUseDueDate, busy }) {
  const [costId, setCostId] = useState(null);
  if (!out) return <Text>Press Check plan to see whether the funding rules can cover every cost.</Text>;
  const h = headline(out);
  const banner = stale ? (
    <SectionMessage appearance="warning" title="This result is out of date">
      <Text>You changed the plan after this check. Press Check plan to see the result for the current edits. Follow-ups and Use due date are off until you do.</Text>
    </SectionMessage>
  ) : null;
  if (out.state !== 'ok') {
    return (
      <Stack space="space.200">
      {banner}
      <SectionMessage appearance={h.appearance} title={h.title}>
        <Text>{h.text}</Text>
        {out.state === 'invalid' ? <List type="unordered">{out.errors.map((e, i) => <ListItem key={i}><Text>{`${e.where}: ${e.message}`}</Text></ListItem>)}</List> : null}
        {out.state === 'incomplete' ? <List type="unordered">{out.problems.map((p) => <ListItem key={p.issueKey}><Text>{p.text}</Text></ListItem>)}</List> : null}
      </SectionMessage>
      </Stack>
    );
  }
  const rows = allocationRows(out);
  const funds = fundRows(out);
  const r = out.result;
  const chosen = costId || out.plan.costs[0]?.id;
  const fundName = new Map(out.plan.funds.map((f) => [f.id, f.name]));
  return (
    <Stack space="space.300">
      {banner}
      <SectionMessage appearance={h.appearance} title={h.title}>
        <Text>{h.text}</Text>
      </SectionMessage>

      {r.groups.map((g, i) => (
        <SectionMessage key={i} appearance="warning" title={groupTitle(g)}>
          <Text>{g.sentence}</Text>
          {g.idleFunds.map((x) => (
            <Text key={x.fundId}>{x.sentence}</Text>
          ))}
        </SectionMessage>
      ))}

      {out.repairs.length ? (
        <Stack space="space.100">
          <Heading size="small">What would close the gap</Heading>
          <Text>Each line reruns the allocation with one rule relaxed, for pots that still have money left and costs they cannot pay (the best five are shown). Suggestions never edit the plan. Get the funder's approval before changing a funding rule.</Text>
          <List type="unordered">
            {out.repairs.map((o) => {
              const made = followUps[`${o.key}|${out.fingerprint}`];
              return (
                <ListItem key={o.key}>
                  <Stack space="space.050">
                    <Text>{o.sentence}</Text>
                    {made ? (
                      <Inline space="space.100">
                        <Text>{made.reused ? 'Follow-up already made:' : 'Follow-up created:'}</Text>
                        <IssueLink siteUrl={siteUrl} issueKey={made.key} />
                      </Inline>
                    ) : canCreate ? (
                      <Box xcss={narrow}>
                        <Button appearance="subtle" isDisabled={Boolean(busy) || Boolean(stale)} onClick={() => onFollowUp(o.key)}>Create follow-up work item</Button>
                      </Box>
                    ) : null}
                  </Stack>
                </ListItem>
              );
            })}
          </List>
        </Stack>
      ) : null}

      <Stack space="space.100">
        <Heading size="small">Allocation</Heading>
        <DynamicTable
          head={{ cells: ['Cost', 'Work item', 'Category', 'Date', 'Amount', 'Paid by', 'Not covered'].map((c) => ({ key: c, content: c })) }}
          rows={rows.map((x) => ({
            key: x.id,
            cells: [
              { key: 'l', content: x.label },
              { key: 'i', content: <Stack space="space.0"><IssueLink siteUrl={siteUrl} issueKey={x.issueKey} />{x.issueStatus ? <Text size="small">{x.issueStatus}</Text> : null}</Stack> },
              { key: 'c', content: x.category },
              { key: 'd', content: x.dueNote ? (
                <Stack space="space.0">
                  <Text>{x.date}</Text>
                  <Text size="small">{x.dueNote}</Text>
                  {canEditCosts && onUseDueDate ? <Button appearance="subtle" isDisabled={Boolean(busy) || Boolean(stale)} onClick={() => onUseDueDate(x.costId, x.dueDate)}>Use due date</Button> : null}
                </Stack>
              ) : x.date },
              { key: 'a', content: x.amount },
              { key: 'p', content: x.paidBy },
              { key: 's', content: x.short ? <Lozenge appearance="removed">{x.short}</Lozenge> : <Lozenge appearance="success">covered</Lozenge> },
            ],
          }))}
        />
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Funding pots</Heading>
        {funds.map((f) => (
          <Stack key={f.id} space="space.050">
            <Inline space="space.100" spread="space-between">
              <Text><Strong>{f.name}</Strong>{` · ${f.rules}`}</Text>
              <Text>{`${f.used} used, ${f.left} left`}</Text>
            </Inline>
            <ProgressBar value={f.share} ariaLabel={`${f.name} used`} />
          </Stack>
        ))}
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Why can or cannot a pot pay for this cost?</Heading>
        <Box xcss={narrow}>
          <Select value={{ label: out.plan.costs.find((c) => c.id === chosen)?.label, value: chosen }} options={out.plan.costs.map((c) => ({ label: c.label, value: c.id }))} onChange={(o) => setCostId(o?.value)} />
        </Box>
        <List type="unordered">
          {(out.options[chosen] || []).map((o) => (
            <ListItem key={o.fundId}>
              <Inline space="space.100">
                <Lozenge appearance={o.state === 'pays' ? 'success' : o.state === 'blocked' ? 'removed' : 'default'}>{stateLabel(o.state)}</Lozenge>
                <Text>{`${fundName.get(o.fundId)}: ${o.text}`}</Text>
              </Inline>
            </ListItem>
          ))}
        </List>
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Checks on this result</Heading>
        <List type="unordered">
          {out.verification.checks.map((c) => (
            <ListItem key={c.name}><Text>{`${c.ok ? 'Passed' : 'FAILED'}: ${c.name}`}</Text></ListItem>
          ))}
        </List>
        <Text size="small">{`Input fingerprint ${out.fingerprint}`}</Text>
      </Stack>

      <Stack space="space.100">
        <Heading size="small">Compared with the last receipt</Heading>
        <Text>{comparisonText(out.comparison)}</Text>
        {out.comparison && !out.comparison.current ? (
          <Stack space="space.050">
            <List type="unordered">
              {[...out.comparison.diff.funds, ...out.comparison.diff.costs].map((d, i) => (
                <ListItem key={i}><Text>{d.text}</Text></ListItem>
              ))}
            </List>
            <Text>{deltaText(out.comparison.delta)}</Text>
          </Stack>
        ) : null}
      </Stack>
    </Stack>
  );
}

function Receipts({ receipts }) {
  if (!receipts.length) return <Text>No receipts yet. A receipt records the exact inputs and result of a saved plan, with the date and who saved it.</Text>;
  return (
    <DynamicTable
      head={{ cells: ['Saved', 'By', 'Result', 'Allocated', 'Not covered', 'Fingerprint'].map((c) => ({ key: c, content: c })) }}
      rows={receipts.map((r) => ({
        key: r.id,
        cells: [
          { key: 'd', content: friendlyDateTime(r.savedAt) },
          { key: 'b', content: r.savedBy ? <User accountId={r.savedBy} /> : 'unknown' },
          { key: 's', content: <Lozenge appearance={r.summary.status === 'funded' ? 'success' : 'moved'}>{statusLabel(r.summary.status)}</Lozenge> },
          { key: 'a', content: formatCents(r.summary.allocatedCents) },
          { key: 'n', content: formatCents(r.summary.shortfallCents) },
          { key: 'f', content: r.fingerprint },
        ],
      }))}
    />
  );
}

function App() {
  const context = useProductContext();
  const [state, setState] = useState(null);
  const [draft, setDraft] = useState(null);
  const [out, setOut] = useState(null);
  // The draft (as JSON) that the shown result was computed from. If the draft differs, the result is out of date.
  const [outKey, setOutKey] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState(null);
  const [tab, setTab] = useState(0);
  const [followUps, setFollowUps] = useState({});
  const [confirmReload, setConfirmReload] = useState(false);
  const pickedTab = useRef(false);

  const load = async () => {
    const s = await call('getState');
    setState(s);
    setDraft(toDraft(s.plan));
    if (s.followUps) setFollowUps(s.followUps);
    return s;
  };

  // Open on the Result tab with the check already run when a saved plan has something to check.
  useEffect(() => {
    load()
      .then(async (s) => {
        if (s.plan.costs.length && s.plan.funds.length) {
          setOut(await call('run', {}));
          setOutKey(JSON.stringify(toDraft(s.plan)));
          if (!pickedTab.current) setTab(2);
        }
      })
      .catch((e) => setError(e.message));
  }, []);

  const act = async (name, fn) => {
    setBusy(name);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e.message);
      const shown = outFromError(e.details);
      if (shown) {
        setOut(shown);
        setOutKey(JSON.stringify(draft));
      }
    } finally {
      setBusy('');
    }
  };

  if (error && !state) return <SectionMessage appearance="error" title="FundRoute could not load"><Text>{error}</Text></SectionMessage>;
  if (!state || !draft) return <Spinner label="Loading" />;

  const saved = toDraft(state.plan);
  const dirty = !sameDraft(draft, saved);
  const stale = Boolean(out) && outKey !== JSON.stringify(draft);
  const errors = out?.state === 'invalid' ? out.errors : [];
  const siteUrl = context?.siteUrl;
  const empty = !state.plan.costs.length && !state.plan.funds.length;

  const check = () => act('check', async () => {
    const res = await call('run', { plan: fromDraft(draft) });
    setOut(res);
    setOutKey(JSON.stringify(draft));
    setTab(2);
  });
  const discard = () => act('discard', async () => {
    setDraft(saved);
    if (state.plan.costs.length && state.plan.funds.length) {
      setOut(await call('run', {}));
      setOutKey(JSON.stringify(saved));
    } else {
      setOut(null);
      setOutKey('');
    }
  });
  const save = () => act('save', async () => {
    await call('savePlan', { plan: fromDraft(draft), baseVersion: state.planVersion });
    const s = await load();
    setOut(await call('run', {}));
    setOutKey(JSON.stringify(toDraft(s.plan)));
  });
  const followUp = (repairKey) => act('followup', async () => {
    const made = await call('createFollowUp', { plan: out.plan, repairKey });
    setFollowUps({ ...followUps, [`${repairKey}|${out.fingerprint}`]: made });
  });
  const receipt = () => act('receipt', async () => {
    await call('saveReceipt', { reviewedVersion: out?.fingerprint });
    const s = await load();
    setOut(await call('run', {}));
    setOutKey(JSON.stringify(toDraft(s.plan)));
    setTab(3);
  });
  const useDueDate = (costId, dueDate) => {
    const next = { ...draft, costs: draft.costs.map((c) => (c.id === costId ? { ...c, date: dueDate } : c)) };
    setDraft(next);
    act('check', async () => {
      const res = await call('run', { plan: fromDraft(next) });
      setOut(res);
      setOutKey(JSON.stringify(next));
      setTab(2);
    });
  };

  const example = () => act('example', async () => {
    // Replacing a plan that has content takes a second click.
    if (!empty && !confirmReload) {
      setConfirmReload(true);
      return;
    }
    setConfirmReload(false);
    await call('loadExample', { replace: !empty });
    const s = await load();
    setOut(await call('run', {}));
    setOutKey(JSON.stringify(toDraft(s.plan)));
    setTab(2);
  });

  return (
    <Stack space="space.300">
      <Stack space="space.100">
        <Inline space="space.100" alignBlock="center">
          <Heading size="medium">Funding check</Heading>
          {dirty ? <Lozenge appearance="moved">unsaved changes</Lozenge> : <Lozenge>saved</Lozenge>}
        </Inline>
        <Text>Can these funding pots pay for these costs, within each pot's rules? If not, which costs are stuck, and why.</Text>
        <Text>Everyone who can browse this project can see the funding plan, including cost labels and amounts.</Text>
      </Stack>

      {empty ? (
        <SectionMessage appearance="information" title="Start with your own numbers or a made up example">
          <Text>Add cost lines and funding pots below. Or load the example: it creates six work items labelled fundroute-example in this project and a plan where the totals balance but CAD 1,500.00 cannot be covered.</Text>
          {state.canEditFunds ? <Button onClick={example} isDisabled={Boolean(busy)}>Load example</Button> : <Text>A project administrator can load the example.</Text>}
        </SectionMessage>
      ) : null}

      {error ? <SectionMessage appearance="error"><Text>{error}</Text></SectionMessage> : null}

      <ButtonGroup>
        <Button appearance="primary" onClick={check} isDisabled={Boolean(busy)}>{busy === 'check' ? 'Checking...' : 'Check plan'}</Button>
        <Button onClick={save} isDisabled={Boolean(busy) || !dirty || (!state.canEditCosts && !state.canEditFunds)}>Save plan</Button>
        <Button onClick={discard} isDisabled={Boolean(busy) || !dirty}>Discard changes</Button>
        <Button onClick={receipt} isDisabled={Boolean(busy) || dirty || stale || empty || !state.canEditCosts}>Save receipt</Button>
        {!empty && state.canEditFunds ? <Button appearance={confirmReload ? 'warning' : 'subtle'} onClick={example} isDisabled={Boolean(busy)}>{confirmReload ? 'Replace my plan with the example' : 'Reload example'}</Button> : null}
        {confirmReload ? <Button appearance="subtle" isDisabled={Boolean(busy)} onClick={() => setConfirmReload(false)}>Keep my plan</Button> : null}
      </ButtonGroup>
      {confirmReload ? <Text>Reloading the example replaces the plan saved for this project. Saved receipts are kept.</Text> : null}
      {dirty ? <Text size="small">Check plan works on unsaved changes. Receipts are only saved from a saved plan.</Text> : null}

      <Tabs id="fundroute-tabs" selected={tab} onChange={(i) => { pickedTab.current = true; setTab(i); }}>
        <TabList>
          <Tab>{`Costs (${draft.costs.length})`}</Tab>
          <Tab>{`Funding pots (${draft.funds.length})`}</Tab>
          <Tab>Result</Tab>
          <Tab>{`Receipts (${state.receipts.length})`}</Tab>
        </TabList>
        <TabPanel>
          <Box paddingBlock="space.200">
            <CostsEditor draft={draft} setDraft={setDraft} categories={state.categories} errors={errors} disabled={!state.canEditCosts} limit={state.limits.costs} dateNotes={stale ? undefined : out?.dateNotes} onUseDueDate={useDueDate} />
          </Box>
        </TabPanel>
        <TabPanel>
          <Box paddingBlock="space.200">
            <FundsEditor draft={draft} setDraft={setDraft} categories={state.categories} errors={errors} disabled={!state.canEditFunds} limit={state.limits.funds} />
            {!state.canEditFunds ? <Text>Only a project administrator can change funding pots.</Text> : null}
          </Box>
        </TabPanel>
        <TabPanel>
          <Box paddingBlock="space.200">
            <Result out={out} stale={stale} siteUrl={siteUrl} canCreate={state.canCreateItems} canEditCosts={state.canEditCosts} followUps={followUps} onFollowUp={followUp} onUseDueDate={useDueDate} busy={busy} />
          </Box>
        </TabPanel>
        <TabPanel>
          <Box paddingBlock="space.200">
            <Receipts receipts={state.receipts} />
          </Box>
        </TabPanel>
      </Tabs>
    </Stack>
  );
}

ForgeReconciler.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
