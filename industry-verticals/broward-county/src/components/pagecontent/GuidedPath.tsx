'use client';

import {
  FormEvent,
  JSX,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Field, Text, useSitecore } from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';

type JsonField<T> = { jsonValue?: T };

interface GuidedPathDatasource {
  Title?: JsonField<Field<string>>;
  Intro?: JsonField<Field<string>>;
}

export type GuidedPathProps = ComponentProps & {
  fields?: {
    data?: {
      datasource?: GuidedPathDatasource | null;
    };
  };
};

type PaneId =
  | 'residency'
  | 'income'
  | 'services'
  | 'offramp-residency'
  | 'offramp-income'
  | 'form-heart'
  | 'form-cancer'
  | 'form-other'
  | 'done-heart'
  | 'done-cancer'
  | 'done-other';

type Concern = 'heart' | 'cancer' | 'other';

type Phase = 'pane' | 'thinking' | 'exiting';

/** Demo income ceilings at 175% FPL — from Home/faq/Income-guidelines. */
const INCOME_LIMITS_BY_FAMILY_SIZE: Record<number, number> = {
  1: 27930,
  2: 37870,
  3: 47810,
  4: 57750,
  5: 67690,
  6: 77630,
  7: 87570,
  8: 97510,
};

const INCOME_PER_EXTRA_PERSON = 9940;

const FAMILY_SIZES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10] as const;

const THINKING_MS = 1400;
const SLIDE_MS = 320;
const TYPE_MS = 38;

const STORAGE_KEY = 'broward.guidedPath';

/** Cmd+Control+1 — resident → income OK → heart registration */
const DEMO_SCENARIO_1 = {
  address: '2580 Davies Rd, Fort Lauderdale, FL 33317',
  familySize: 4,
  income: '40,000',
  heart: {
    name: 'John Doe',
    phone: '212-555-2368',
    email: 'jdoe@somemail.com',
    pref: 'afternoon',
    notes: 'I have had a histroy of high blood pressure and cholesterol',
  },
} as const;

/** Cmd+Control+2 — resident → income OK → cancer waitlist */
const DEMO_SCENARIO_2 = {
  address: '4401 N University Dr, Lauderhill, FL 33351',
  familySize: 6,
  income: '70,000',
  cancer: {
    name: 'Jane Smith',
    email: 'jane@somemail.com',
    phone: '213-258-2858',
    interest: 'skin cancer',
  },
} as const;

/** Cmd+Control+3 — resident → income OK → other feedback */
const DEMO_SCENARIO_3 = {
  address: '7700 W Sunrise Blvd, Plantation, FL 33322',
  familySize: 2,
  income: '32,000',
  other: {
    name: 'C Huey',
    email: 'petspetspets@somemail.com',
    need: 'Veterinarian subsidies for cats and dogs',
  },
} as const;

/** Cmd+Control+4 — resident → income too high → offramp */
const DEMO_SCENARIO_4 = {
  address: '1 Seminole Way, Davie, FL 33314',
  familySize: 4,
  income: '80,000',
} as const;

/** Cmd+Control+5 — outside county → not a resident offramp */
const DEMO_SCENARIO_5 = {
  address: '347 Don Shula Dr, Miami Gardens, FL 33056',
} as const;

const sleep = (ms: number, signal: AbortSignal): Promise<void> =>
  new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(resolve, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });

const typeText = async (
  text: string,
  setValue: (value: string) => void,
  signal: AbortSignal,
  charDelay = TYPE_MS
): Promise<void> => {
  setValue('');
  let built = '';
  for (const ch of text) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    built += ch;
    setValue(built);
    await sleep(charDelay, signal);
  }
};

/** Future demo control: ?gp= or localStorage broward.guidedPath JSON. */
type JourneyConfig = {
  /** Jump straight to a pane on mount (demo / rehearsal). */
  startAt?: PaneId;
};

const isPaneId = (value: unknown): value is PaneId =>
  typeof value === 'string' &&
  [
    'residency',
    'income',
    'services',
    'offramp-residency',
    'offramp-income',
    'form-heart',
    'form-cancer',
    'form-other',
    'done-heart',
    'done-cancer',
    'done-other',
  ].includes(value);

const readJourneyConfig = (): JourneyConfig => {
  if (typeof window === 'undefined') return {};

  try {
    const fromQuery = new URLSearchParams(window.location.search).get('gp');
    if (fromQuery) {
      const parsed = JSON.parse(fromQuery) as JourneyConfig;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    /* ignore bad query JSON */
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as JourneyConfig;
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {
    /* ignore bad storage JSON */
  }

  return {};
};

const incomeLimitForFamilySize = (size: number): number => {
  if (INCOME_LIMITS_BY_FAMILY_SIZE[size]) return INCOME_LIMITS_BY_FAMILY_SIZE[size];
  if (size < 1) return INCOME_LIMITS_BY_FAMILY_SIZE[1];
  return INCOME_LIMITS_BY_FAMILY_SIZE[8] + (size - 8) * INCOME_PER_EXTRA_PERSON;
};

const parseIncome = (raw: string): number | null => {
  const cleaned = raw.replace(/[$,\s]/g, '');
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

const emptyHint = (
  <div className="component guided-path">
    <div className="component-content">
      <span className="is-empty-hint">GuidedPath</span>
    </div>
  </div>
);

const ThinkingDots = (): JSX.Element => (
  <div className="guided-path__thinking" role="status" aria-live="polite" aria-label="Thinking">
    <span className="guided-path__thinking-label">Checking that for you</span>
    <span className="guided-path__dots" aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  </div>
);

const ExternalLink = ({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}): JSX.Element => (
  <a href={href} target="_blank" rel="noreferrer">
    {children}
  </a>
);

const OfframpResidency = (): JSX.Element => (
  <div className="guided-path__outcome">
    <p className="guided-path__assistant">
      Thank you for checking. The Broward County Health Care Plan is for people who live in Broward
      County. If you are in crisis or need care today, please use the resources below — you still
      deserve help.
    </p>
    <div className="guided-path__outcome-body glass-card">
      <h3>Who can use the plan?</h3>
      <p>
        The plan is for Broward County residents with limited income and assets who do not qualify
        for other coverage such as Medicare or Medicaid. You generally must:
      </p>
      <ul>
        <li>Be a resident of Broward County</li>
        <li>Be a U.S. citizen or a documented legal resident of the U.S.</li>
        <li>Not be eligible for other health care coverage, including Medicare and Medicaid</li>
        <li>Have income at or below 175% of the federal poverty guidelines</li>
        <li>Meet asset allowance guidelines</li>
      </ul>
      <p>
        At launch, covered services focus on preventive <strong>heart screening</strong> and{' '}
        <strong>cancer screening</strong>.
      </p>
      <h3>If you need care now</h3>
      <ul className="guided-path__resource-list">
        <li>
          <ExternalLink href="https://www.floridahealth.gov/">Florida Department of Health</ExternalLink>{' '}
          — local clinics and public health programs
        </li>
        <li>
          <ExternalLink href="https://www.healthcare.gov/">HealthCare.gov</ExternalLink> — federal
          marketplace plans and help finding coverage
        </li>
        <li>
          <ExternalLink href="https://www.myflfamilies.com/services/public-assistance">
            Florida Medicaid / public assistance
          </ExternalLink>
        </li>
        <li>
          <ExternalLink href="https://988lifeline.org/">988 Suicide &amp; Crisis Lifeline</ExternalLink>{' '}
          — call or text 988 (24/7)
        </li>
        <li>
          Emergency medical care — call <strong>911</strong> if you are having a medical emergency
        </li>
      </ul>
      <p>
        <a className="guided-path__faq-link" href="/faq/Who-qualifies">
          Read the full “Who qualifies” FAQ
        </a>
      </p>
    </div>
  </div>
);

const OfframpIncome = ({
  familySize,
  income,
  limit,
}: {
  familySize: number;
  income: number;
  limit: number;
}): JSX.Element => (
  <div className="guided-path__outcome">
    <p className="guided-path__assistant">
      Based on what you shared, your household income looks above the County’s current guideline for
      this plan (about ${limit.toLocaleString()} a year for a family of {familySize}). That does not
      mean you are out of options — here are places that can help, including if you need care soon.
    </p>
    <div className="guided-path__outcome-body glass-card">
      <p className="guided-path__muted">
        You entered about <strong>${Math.round(income).toLocaleString()}</strong> annual income for a
        household of <strong>{familySize}</strong>. Guidelines use 175% of federal poverty levels and
        may be updated before January 1, 2027.
      </p>
      <h3>Other coverage you can explore</h3>
      <ul className="guided-path__resource-list">
        <li>
          <ExternalLink href="https://www.medicare.gov/">Medicare</ExternalLink> — if you are 65+ or
          qualify by disability
        </li>
        <li>
          <ExternalLink href="https://www.myflfamilies.com/services/public-assistance">
            Florida Medicaid
          </ExternalLink>{' '}
          — income-based coverage, including for many children and pregnant people
        </li>
        <li>
          <ExternalLink href="https://www.floridablue.com/shop">
            Florida health insurance marketplace
          </ExternalLink>{' '}
          / <ExternalLink href="https://www.healthcare.gov/">HealthCare.gov</ExternalLink> —
          marketplace plans with possible subsidies
        </li>
        <li>
          <ExternalLink href="https://www.broward.org/HumanServices/Pages/Default.aspx">
            Broward County Human Services
          </ExternalLink>{' '}
          — local programs and referrals
        </li>
        <li>
          <ExternalLink href="https://988lifeline.org/">988</ExternalLink> for emotional crisis
          support · <strong>911</strong> for medical emergencies
        </li>
      </ul>
      <p>
        <a className="guided-path__faq-link" href="/faq/Income-guidelines">
          See income guideline examples
        </a>
      </p>
    </div>
  </div>
);

type HeartFormValues = {
  name: string;
  phone: string;
  email: string;
  pref: string;
  notes: string;
};

const EMPTY_HEART_FORM: HeartFormValues = {
  name: '',
  phone: '',
  email: '',
  pref: 'morning',
  notes: '',
};

const HeartRegistrationForm = ({
  values,
  onChange,
  onSubmit,
}: {
  values: HeartFormValues;
  onChange: (patch: Partial<HeartFormValues>) => void;
  onSubmit: () => void;
}): JSX.Element => {
  const formId = useId();
  return (
    <form
      className="guided-path__form glass-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3>Heart screening — start your registration</h3>
      <p>
        Share a few details so County staff can follow up about preventive heart screening under the
        Health Care Plan. If you feel chest pain, shortness of breath, or other emergency symptoms
        now, call <strong>911</strong>.
      </p>
      <div className="guided-path__form-grid guided-path__inputs">
        <label htmlFor={`${formId}-name`}>
          Full name
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-phone`}>
          Phone
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-email`}>
          Email
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => onChange({ email: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-pref`} className="guided-path__form-span">
          Preferred contact time
          <select
            id={`${formId}-pref`}
            name="pref"
            value={values.pref}
            onChange={(e) => onChange({ pref: e.target.value })}
          >
            <option value="morning">Morning</option>
            <option value="afternoon">Afternoon</option>
            <option value="evening">Evening</option>
          </select>
        </label>
        <label htmlFor={`${formId}-notes`} className="guided-path__form-span">
          Anything we should know?
          <textarea
            id={`${formId}-notes`}
            name="notes"
            rows={3}
            value={values.notes}
            onChange={(e) => onChange({ notes: e.target.value })}
          />
        </label>
      </div>
      <button type="submit" className="button button-main guided-path__btn">
        Submit registration
      </button>
    </form>
  );
};

type CancerFormValues = {
  name: string;
  email: string;
  phone: string;
  interest: string;
};

const EMPTY_CANCER_FORM: CancerFormValues = {
  name: '',
  email: '',
  phone: '',
  interest: '',
};

type OtherFormValues = {
  name: string;
  email: string;
  need: string;
};

const EMPTY_OTHER_FORM: OtherFormValues = {
  name: '',
  email: '',
  need: '',
};

const CancerWaitlistForm = ({
  values,
  onChange,
  onSubmit,
}: {
  values: CancerFormValues;
  onChange: (patch: Partial<CancerFormValues>) => void;
  onSubmit: () => void;
}): JSX.Element => {
  const formId = useId();
  return (
    <form
      className="guided-path__form glass-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3>Cancer screening waitlist</h3>
      <p>
        Cancer screening under the plan is still being confirmed. Join the waitlist and we will
        contact you as the County publishes timing, locations, and eligibility details. If you have
        urgent symptoms, seek care now — do not wait for this list.
      </p>
      <div className="guided-path__form-grid guided-path__inputs">
        <label htmlFor={`${formId}-name`}>
          Full name
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            required
            autoComplete="name"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-email`}>
          Email
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            value={values.email}
            onChange={(e) => onChange({ email: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-phone`}>
          Phone
          <input
            id={`${formId}-phone`}
            name="phone"
            type="tel"
            autoComplete="tel"
            value={values.phone}
            onChange={(e) => onChange({ phone: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-interest`} className="guided-path__form-span">
          Screening interest (optional)
          <input
            id={`${formId}-interest`}
            name="interest"
            type="text"
            placeholder="e.g. breast, colorectal, cervical"
            value={values.interest}
            onChange={(e) => onChange({ interest: e.target.value })}
          />
        </label>
      </div>
      <button type="submit" className="button button-main guided-path__btn">
        Join the waitlist
      </button>
    </form>
  );
};

const OtherFeedbackForm = ({
  values,
  onChange,
  onSubmit,
}: {
  values: OtherFormValues;
  onChange: (patch: Partial<OtherFormValues>) => void;
  onSubmit: () => void;
}): JSX.Element => {
  const formId = useId();
  return (
    <form
      className="guided-path__form glass-card"
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
    >
      <h3>Tell us what else would help</h3>
      <p>
        At launch the plan focuses on preventive heart and cancer screening. Your feedback helps the
        County understand what other resources residents want added over time. If you need care
        today, please use the crisis and coverage links below as well.
      </p>
      <div className="guided-path__form-grid guided-path__inputs">
        <label htmlFor={`${formId}-name`}>
          Name (optional)
          <input
            id={`${formId}-name`}
            name="name"
            type="text"
            autoComplete="name"
            value={values.name}
            onChange={(e) => onChange({ name: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-email`}>
          Email (optional)
          <input
            id={`${formId}-email`}
            name="email"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={(e) => onChange({ email: e.target.value })}
          />
        </label>
        <label htmlFor={`${formId}-need`} className="guided-path__form-span">
          What health concerns or services should the plan consider next?
          <textarea
            id={`${formId}-need`}
            name="need"
            rows={4}
            required
            value={values.need}
            onChange={(e) => onChange({ need: e.target.value })}
          />
        </label>
      </div>
      <ul className="guided-path__resource-list">
        <li>
          <ExternalLink href="https://988lifeline.org/">988</ExternalLink> ·{' '}
          <ExternalLink href="https://www.healthcare.gov/">HealthCare.gov</ExternalLink> ·{' '}
          <strong>911</strong> for emergencies
        </li>
      </ul>
      <button type="submit" className="button button-main guided-path__btn">
        Send feedback
      </button>
    </form>
  );
};

const DoneMessage = ({ kind }: { kind: Concern }): JSX.Element => {
  const copy =
    kind === 'heart'
      ? {
          title: 'Registration received',
          body: (
            <>
              <p>
                Thank you. A County team member will follow up using the contact details you shared
                with next steps for preventive heart screening — including how scheduling and
                participating locations will work as the plan opens.
              </p>
              <p>
                Keep an eye on your phone and email. If your situation becomes urgent before then,
                call <strong>911</strong> or go to the nearest emergency department.
              </p>
            </>
          ),
        }
      : kind === 'cancer'
        ? {
            title: 'You are on the waitlist',
            body: (
              <>
                <p>
                  Thank you for joining the cancer screening waitlist. Cancer screening timing is
                  still being confirmed by the County. We will reach out when locations, schedules,
                  and eligibility details are published.
                </p>
                <p>
                  Please do not delay care for concerning symptoms — talk with a clinician or seek
                  urgent care while you wait for plan updates.
                </p>
              </>
            ),
          }
        : {
            title: 'Feedback received',
            body: (
              <>
                <p>
                  Thank you for telling us what matters to you. Resident input helps shape what the
                  County considers adding beyond heart and cancer screening.
                </p>
                <p>
                  Meanwhile, explore Medicaid, Medicare, marketplace coverage, and local Human
                  Services if you need help sooner.
                </p>
              </>
            ),
          };

  return (
    <div className="guided-path__outcome">
      <div className="guided-path__outcome-body glass-card">
        <h3>{copy.title}</h3>
        {copy.body}
      </div>
    </div>
  );
};

const GuidedPathView = ({ fields, params }: GuidedPathProps): JSX.Element => {
  const { page } = useSitecore();
  const isEditing = page.mode.isEditing;
  const id = params?.RenderingIdentifier;
  const styles = `${params?.styles || ''}`.trimEnd();
  const datasource = fields?.data?.datasource;

  const formIds = useId();

  const [pane, setPane] = useState<PaneId>('residency');
  const [phase, setPhase] = useState<Phase>('pane');
  const [address, setAddress] = useState('');
  const [familySize, setFamilySize] = useState(1);
  const [incomeText, setIncomeText] = useState('');
  const [incomeError, setIncomeError] = useState('');
  const [lastIncome, setLastIncome] = useState(0);
  const [lastLimit, setLastLimit] = useState(0);
  const [heartForm, setHeartForm] = useState<HeartFormValues>(EMPTY_HEART_FORM);
  const [cancerForm, setCancerForm] = useState<CancerFormValues>(EMPTY_CANCER_FORM);
  const [otherForm, setOtherForm] = useState<OtherFormValues>(EMPTY_OTHER_FORM);
  const [configReady, setConfigReady] = useState(false);
  const [demoRunning, setDemoRunning] = useState(false);
  const demoAbortRef = useRef<AbortController | null>(null);
  const transitionTimers = useRef<number[]>([]);

  useEffect(() => {
    const config = readJourneyConfig();
    if (isPaneId(config.startAt)) setPane(config.startAt);
    setConfigReady(true);
    return () => {
      demoAbortRef.current?.abort();
      transitionTimers.current.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const clearTransitionTimers = useCallback(() => {
    transitionTimers.current.forEach((t) => window.clearTimeout(t));
    transitionTimers.current = [];
  }, []);

  const goTo = useCallback((next: PaneId, withThinking: boolean): Promise<void> => {
    clearTransitionTimers();
    return new Promise((resolve) => {
      const track = (ms: number, fn: () => void) => {
        const id = window.setTimeout(fn, ms);
        transitionTimers.current.push(id);
      };

      if (!withThinking) {
        setPhase('exiting');
        track(SLIDE_MS, () => {
          setPane(next);
          setPhase('pane');
          resolve();
        });
        return;
      }

      setPhase('exiting');
      track(SLIDE_MS, () => {
        setPhase('thinking');
        track(THINKING_MS, () => {
          setPane(next);
          setPhase('pane');
          resolve();
        });
      });
    });
  }, [clearTransitionTimers]);

  const resetFields = useCallback(() => {
    setAddress('');
    setFamilySize(1);
    setIncomeText('');
    setIncomeError('');
    setLastIncome(0);
    setLastLimit(0);
    setHeartForm(EMPTY_HEART_FORM);
    setCancerForm(EMPTY_CANCER_FORM);
    setOtherForm(EMPTY_OTHER_FORM);
  }, []);

  const restart = useCallback(() => {
    demoAbortRef.current?.abort();
    demoAbortRef.current = null;
    setDemoRunning(false);
    resetFields();
    void goTo('residency', false);
  }, [goTo, resetFields]);

  const submitIncome = useCallback(
    (size: number, incomeRaw: string) => {
      const income = parseIncome(incomeRaw);
      if (income === null) {
        setIncomeError('Enter your annual household income as a number.');
        return goTo('income', false);
      }
      setIncomeError('');
      const limit = incomeLimitForFamilySize(size);
      setLastIncome(income);
      setLastLimit(limit);
      return income <= limit ? goTo('services', true) : goTo('offramp-income', true);
    },
    [goTo]
  );

  const onResidencySubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!address.trim()) {
      setIncomeError('');
      return;
    }
    void goTo('income', true);
  };

  const onIncomeSubmit = (event: FormEvent) => {
    event.preventDefault();
    void submitIncome(familySize, incomeText);
  };

  const onConcern = (concern: Concern) => {
    const next: PaneId =
      concern === 'heart' ? 'form-heart' : concern === 'cancer' ? 'form-cancer' : 'form-other';
    void goTo(next, true);
  };

  const runThroughIncome = useCallback(
    async (
      signal: AbortSignal,
      scenario: { address: string; familySize: number; income: string }
    ) => {
      await sleep(400, signal);
      await typeText(scenario.address, setAddress, signal);
      await sleep(2000, signal);
      await goTo('income', true);

      await sleep(350, signal);
      setFamilySize(scenario.familySize);
      await sleep(450, signal);
      await typeText(scenario.income, setIncomeText, signal, 55);
      await sleep(2000, signal);
      await submitIncome(scenario.familySize, scenario.income);
    },
    [goTo, submitIncome]
  );

  const beginDemo = useCallback(
    async (signal: AbortSignal, run: (signal: AbortSignal) => Promise<void>) => {
      setDemoRunning(true);
      resetFields();
      clearTransitionTimers();
      setPane('residency');
      setPhase('pane');
      try {
        await run(signal);
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) throw err;
      } finally {
        if (!signal.aborted) setDemoRunning(false);
      }
    },
    [clearTransitionTimers, resetFields]
  );

  const runScenario1 = useCallback(
    (signal: AbortSignal) =>
      beginDemo(signal, async (sig) => {
        await runThroughIncome(sig, DEMO_SCENARIO_1);
        await sleep(3000, sig);
        await goTo('form-heart', true);
        await sleep(400, sig);
        await typeText(DEMO_SCENARIO_1.heart.name, (v) => setHeartForm((h) => ({ ...h, name: v })), sig);
        await typeText(DEMO_SCENARIO_1.heart.phone, (v) => setHeartForm((h) => ({ ...h, phone: v })), sig, 45);
        await typeText(DEMO_SCENARIO_1.heart.email, (v) => setHeartForm((h) => ({ ...h, email: v })), sig, 32);
        setHeartForm((h) => ({ ...h, pref: DEMO_SCENARIO_1.heart.pref }));
        await sleep(350, sig);
        await typeText(
          DEMO_SCENARIO_1.heart.notes,
          (v) => setHeartForm((h) => ({ ...h, notes: v })),
          sig,
          28
        );
        await sleep(3000, sig);
        await goTo('done-heart', true);
      }),
    [beginDemo, goTo, runThroughIncome]
  );

  const runScenario2 = useCallback(
    (signal: AbortSignal) =>
      beginDemo(signal, async (sig) => {
        await runThroughIncome(sig, DEMO_SCENARIO_2);
        await sleep(3000, sig);
        await goTo('form-cancer', true);
        await sleep(400, sig);
        await typeText(DEMO_SCENARIO_2.cancer.name, (v) => setCancerForm((c) => ({ ...c, name: v })), sig);
        await typeText(DEMO_SCENARIO_2.cancer.email, (v) => setCancerForm((c) => ({ ...c, email: v })), sig, 32);
        await typeText(DEMO_SCENARIO_2.cancer.phone, (v) => setCancerForm((c) => ({ ...c, phone: v })), sig, 45);
        await typeText(
          DEMO_SCENARIO_2.cancer.interest,
          (v) => setCancerForm((c) => ({ ...c, interest: v })),
          sig,
          40
        );
        await sleep(3000, sig);
        await goTo('done-cancer', true);
      }),
    [beginDemo, goTo, runThroughIncome]
  );

  const runScenario3 = useCallback(
    (signal: AbortSignal) =>
      beginDemo(signal, async (sig) => {
        await runThroughIncome(sig, DEMO_SCENARIO_3);
        await sleep(3000, sig);
        await goTo('form-other', true);
        await sleep(400, sig);
        await typeText(DEMO_SCENARIO_3.other.name, (v) => setOtherForm((o) => ({ ...o, name: v })), sig);
        await typeText(DEMO_SCENARIO_3.other.email, (v) => setOtherForm((o) => ({ ...o, email: v })), sig, 32);
        await typeText(DEMO_SCENARIO_3.other.need, (v) => setOtherForm((o) => ({ ...o, need: v })), sig, 28);
        await sleep(3000, sig);
        await goTo('done-other', true);
      }),
    [beginDemo, goTo, runThroughIncome]
  );

  const runScenario4 = useCallback(
    (signal: AbortSignal) =>
      beginDemo(signal, async (sig) => {
        // Income above the household-4 ceiling → offramp-income via Check my income
        await runThroughIncome(sig, DEMO_SCENARIO_4);
      }),
    [beginDemo, runThroughIncome]
  );

  const runScenario5 = useCallback(
    (signal: AbortSignal) =>
      beginDemo(signal, async (sig) => {
        await sleep(400, sig);
        await typeText(DEMO_SCENARIO_5.address, setAddress, sig);
        await sleep(2000, sig);
        // Demo shortcut: skip geocode; click the non-resident path
        await goTo('offramp-residency', true);
      }),
    [beginDemo, goTo]
  );

  useEffect(() => {
    if (isEditing) return;

    const onKeyDown = (event: KeyboardEvent) => {
      // Cmd+Control+1–5 (macOS): meta + ctrl. Avoid Shift — OS / IDE claim those chords.
      if (!event.metaKey || !event.ctrlKey || event.shiftKey || event.altKey) return;
      if (event.repeat) return;

      const runners: Record<string, (signal: AbortSignal) => Promise<void>> = {
        Digit1: runScenario1,
        Digit2: runScenario2,
        Digit3: runScenario3,
        Digit4: runScenario4,
        Digit5: runScenario5,
        '1': runScenario1,
        '2': runScenario2,
        '3': runScenario3,
        '4': runScenario4,
        '5': runScenario5,
      };
      const run = runners[event.code] || runners[event.key];
      if (!run) return;

      event.preventDefault();
      demoAbortRef.current?.abort();
      const controller = new AbortController();
      demoAbortRef.current = controller;
      void run(controller.signal);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isEditing, runScenario1, runScenario2, runScenario3, runScenario4, runScenario5]);

  const limitHint = useMemo(() => incomeLimitForFamilySize(familySize), [familySize]);

  if (!datasource && !isEditing) {
    return emptyHint;
  }

  if (!configReady && !isEditing) {
    return (
      <div className={`component guided-path ${styles}`} id={id || undefined}>
        <div className="container">
          <div className="guided-path__panel glass-panel">
            <ThinkingDots />
          </div>
        </div>
      </div>
    );
  }

  const showThinking = phase === 'thinking';
  const paneClass =
    phase === 'exiting'
      ? 'guided-path__pane is-exit'
      : phase === 'pane'
        ? 'guided-path__pane is-enter'
        : 'guided-path__pane is-hidden';

  return (
    <div className={`component guided-path ${styles}`} id={id || undefined}>
      <div className="container">
        <div
          className={`guided-path__panel glass-panel${
            pane !== 'residency' && !showThinking ? ' has-footer' : ''
          }${demoRunning ? ' is-demo' : ''}`}
        >
          {(isEditing || datasource?.Title?.jsonValue?.value) && (
            <h2 className="guided-path__title">
              <Text field={datasource?.Title?.jsonValue} />
            </h2>
          )}
          {(isEditing || datasource?.Intro?.jsonValue?.value) && (
            <p className="guided-path__intro">
              <Text field={datasource?.Intro?.jsonValue} />
            </p>
          )}

          <div className="guided-path__chat" aria-live="polite">
            {showThinking ? (
              <ThinkingDots />
            ) : (
              <div key={pane} className={paneClass}>
                {pane === 'residency' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      Hi — I can help you see whether the Broward County Health Care Plan might be a
                      fit. </p>
                    <p>
                      Are you a resident of Broward County? Enter the address where you
                      live, or let me know if you live somewhere else.
                    </p>
                    <form className="guided-path__controls" onSubmit={onResidencySubmit}>
                      <label htmlFor={`${formIds}-address`} className="guided-path__field">
                        Your Address
                        <input
                          id={`${formIds}-address`}
                          type="text"
                          value={address}
                          onChange={(e) => setAddress(e.target.value)}
                          placeholder="Street, City, ZIP - THIS SITE DOES NOT ACTIVELY LOOKUP ADDRESSES, any value is considered a valid county address"
                          autoComplete="street-address"
                        />
                      </label>
                      <div className="guided-path__actions">
                        <button
                          type="submit"
                          className="button button-main guided-path__btn"
                          disabled={!address.trim()}
                        >
                          Continue
                        </button>
                        <button
                          type="button"
                          className="button button-secondary guided-path__btn guided-path__btn--secondary"
                          onClick={() => goTo('offramp-residency', true)}
                        >
                          I am not a Broward resident
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {pane === 'income' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      Thanks. Next I need a sense of your household size and annual income. The plan
                      generally serves households at or below 175% of the federal poverty guidelines
                      — for a family of {familySize}, that is about{' '}
                      <strong>${limitHint.toLocaleString()}</strong> a year in the current example
                      table.
                    </p>
                    <form className="guided-path__controls" onSubmit={onIncomeSubmit}>
                      <div className="guided-path__form-grid guided-path__form-grid--compact guided-path__inputs">
                        <label htmlFor={`${formIds}-family`}>
                          Family / household size
                          <select
                            id={`${formIds}-family`}
                            value={familySize}
                            onChange={(e) => setFamilySize(Number(e.target.value))}
                          >
                            {FAMILY_SIZES.map((n) => (
                              <option key={n} value={n}>
                                {n === 10 ? '10+' : n}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label htmlFor={`${formIds}-income`}>
                          Annual household income
                          <input
                            id={`${formIds}-income`}
                            type="text"
                            inputMode="decimal"
                            value={incomeText}
                            onChange={(e) => setIncomeText(e.target.value)}
                            placeholder="$0"
                            required
                          />
                        </label>
                      </div>
                      {incomeError && <p className="guided-path__error">{incomeError}</p>}
                      <div className="guided-path__actions">
                        <button type="submit" className="button button-main guided-path__btn">
                          Check my income
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {pane === 'services' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      You look within the income guideline we use for this demo. What health concerns
                      do you have today? Choose the path that fits best — if you are in crisis, use
                      988 or 911 first.
                    </p>
                    <div className="guided-path__cards">
                      <button
                        type="button"
                        className="guided-path__card glass-card"
                        onClick={() => onConcern('heart')}
                      >
                        <strong>Heart Health</strong>
                        <span>Register for preventive heart screening</span>
                      </button>
                      <button
                        type="button"
                        className="guided-path__card glass-card"
                        onClick={() => onConcern('cancer')}
                      >
                        <strong>Cancer</strong>
                        <span>Join the cancer screening waitlist</span>
                      </button>
                      <button
                        type="button"
                        className="guided-path__card glass-card"
                        onClick={() => onConcern('other')}
                      >
                        <strong>Other</strong>
                        <span>Tell us what else you need from the plan</span>
                      </button>
                    </div>
                  </div>
                )}

                {pane === 'offramp-residency' && <OfframpResidency />}

                {pane === 'offramp-income' && (
                  <OfframpIncome
                    familySize={familySize}
                    income={lastIncome}
                    limit={lastLimit}
                  />
                )}

                {pane === 'form-heart' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      Heart screening is a covered focus of the plan. Let’s capture your registration
                      details so someone can help you with next steps.
                    </p>
                    <HeartRegistrationForm
                      values={heartForm}
                      onChange={(patch) => setHeartForm((h) => ({ ...h, ...patch }))}
                      onSubmit={() => void goTo('done-heart', true)}
                    />
                  </div>
                )}

                {pane === 'form-cancer' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      Cancer screening is coming as the County confirms timing. I can add you to the
                      waitlist so you hear as soon as details are ready.
                    </p>
                    <CancerWaitlistForm
                      values={cancerForm}
                      onChange={(patch) => setCancerForm((c) => ({ ...c, ...patch }))}
                      onSubmit={() => void goTo('done-cancer', true)}
                    />
                  </div>
                )}

                {pane === 'form-other' && (
                  <div className="guided-path__step-block">
                    <p className="guided-path__assistant">
                      Outside of heart and cancer screening, your voice still matters. Share what
                      you would like to see added — and use the crisis links if you need help today.
                    </p>
                    <OtherFeedbackForm
                      values={otherForm}
                      onChange={(patch) => setOtherForm((o) => ({ ...o, ...patch }))}
                      onSubmit={() => void goTo('done-other', true)}
                    />
                  </div>
                )}

                {pane === 'done-heart' && <DoneMessage kind="heart" />}
                {pane === 'done-cancer' && <DoneMessage kind="cancer" />}
                {pane === 'done-other' && <DoneMessage kind="other" />}
              </div>
            )}
          </div>

          {pane !== 'residency' && !showThinking && (
            <div className="guided-path__footer">
              <button
                type="button"
                className="button button-secondary guided-path__btn guided-path__btn--secondary guided-path__restart"
                onClick={restart}
              >
                Start over
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const Default = GuidedPathView;
export const BrowardCounty = GuidedPathView;
