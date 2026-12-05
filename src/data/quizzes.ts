/**
 * data/quizzes.ts
 *
 * Inhalte aller Quiz-Mockups (Aufgabentext, Elemente, Lösungen, Erklärtexte).
 */

export type QuizType = 'sort' | 'log-select' | 'bucket' | 'timeline'

export interface ExplanationBlock {
  title?: string
  text?: string
  list?: { term?: string, text: string }[]
}

interface QuizBase {
  id: string
  moduleId: string
  number: number
  title: string
  type: QuizType
  typeLabel: string
  prompt: string
  /** Hinweis im Overlay, wenn die Antwort falsch ist (verrät die Lösung nicht) */
  hint: string
  explanation: ExplanationBlock[]
}

export interface SortQuiz extends QuizBase {
  type: 'sort'
  /** In Anzeige-Reihenfolge; `order` ist die korrekte Position (1-basiert). */
  steps: { id: string, text: string, order: number }[]
}

export interface LogLine {
  id: string
  time: string
  user: string
  ip: string
  otp: string
  status: 'OK' | 'FAIL'
  /** Korrekter Angriffstyp; undefined = unverdächtig */
  attack?: string
}

export interface LogSelectQuiz extends QuizBase {
  type: 'log-select'
  lines: LogLine[]
  attackTypes: string[]
}

export type JwtPart = 'header' | 'payload' | 'signature'

export interface BucketQuiz extends QuizBase {
  type: 'bucket'
  buckets: { id: JwtPart, label: string, hint: string }[]
  items: { id: string, label: string, bucket: JwtPart }[]
}

export type TimelineMarker = 'iat' | 'nbf' | 'exp'

export interface TimelineQuiz extends QuizBase {
  type: 'timeline'
  iat: number
  offsets: string[]
  /** Achse in Minuten seit Mitternacht (UTC) */
  start: number
  end: number
  step: number
  solution: Record<TimelineMarker, number>
  markers: { id: TimelineMarker, label: string, description: string }[]
}

export type Quiz = SortQuiz | LogSelectQuiz | BucketQuiz | TimelineQuiz

export interface QuizModule {
  id: string
  title: string
  short: string
  description: string
  icon: string
}

export const modules: QuizModule[] = [
  {
    id: '2fa',
    title: 'Zwei-Faktor-Authentifizierung',
    short: '2FA',
    description: 'Wie Angreifer OTP-Codes ausnutzen – und woran man Angriffe im Log erkennt.',
    icon: 'mdi-shield-key-outline',
  },
  {
    id: 'jwt',
    title: 'JSON Web Tokens',
    short: 'JWT',
    description: 'Aufbau eines JWT und wie Ausstellung und Ablauf eines Tokens funktionieren.',
    icon: 'mdi-code-json',
  },
]

export const quizzes: Quiz[] = [
  {
    id: '2fa-phishing',
    moduleId: '2fa',
    number: 3,
    title: 'Phishing-Angriff rekonstruieren',
    type: 'sort',
    hint: 'Denke an den Ablauf aus Bobs Sicht: Alles beginnt mit der E-Mail. Der Angreifer sitzt als Proxy zwischen Bob und der echten Seite – jede Eingabe von Bob wird sofort weitergereicht, und die echte Seite fragt erst nach dem Passwort den OTP-Code ab.',
    typeLabel: 'Sortierung',
    prompt: 'Bob hat trotz Zwei-Faktor-Authentifizierung seinen Account verloren. Rekonstruiere den Angriff und bringe die Schritte in die richtige Reihenfolge.',
    steps: [
      { id: 's5', text: 'Bob gibt den Code aus seiner App auf der gefälschten Seite ein', order: 5 },
      { id: 's3', text: 'Der Angreifer-Server leitet die Daten sofort an die echte Seite weiter', order: 3 },
      { id: 's7', text: 'Der Angreifer erhält das Session-Cookie und ist eingeloggt', order: 7 },
      { id: 's2', text: 'Bob gibt auf der gefälschten Seite Benutzername und Passwort ein', order: 2 },
      { id: 's4', text: 'Die echte Seite fordert einen OTP-Code an', order: 4 },
      { id: 's1', text: 'Bob klickt auf einen Link in einer E-Mail „Ungewöhnliche Aktivität auf Ihrem Konto“', order: 1 },
      { id: 's6', text: 'Der Angreifer leitet den Code weiter, bevor er abläuft', order: 6 },
    ],
    explanation: [
      {
        text: 'Der Angreifer knackt das OTP nicht, sondern reicht es in Echtzeit durch. Das 30-Sekunden-Fenster hilft hier nicht, denn der Proxy braucht nur Millisekunden. Schutz bieten nur Verfahren, die an die Domain gebunden sind (wie beispielsweise Passkeys).',
      },
    ],
  },
  {
    id: '2fa-serverlog',
    moduleId: '2fa',
    number: 4,
    title: 'Server-Log analysieren und Angriff erkennen',
    type: 'log-select',
    hint: 'Vergleiche OTP-Codes und IP-Adressen: Taucht derselbe Code mehrfach auf? Werden Codes systematisch durchprobiert? Und nicht jeder Fehlversuch ist automatisch ein Angriff – ein Tippfehler sieht anders aus.',
    typeLabel: 'Selektion & Zuordnung',
    prompt: 'Es gab 2 Angriffe. Analysiere den Serverlog, wähle verdächtige Zeilen aus und weise ihnen den richtigen Angriffstyp zu.',
    attackTypes: ['Replay-Angriff', 'Brute Force', 'DDoS', 'SQL-Injection', 'Session-Hijacking'],
    lines: [
      { id: 'l1', time: '13:30:01', user: 'bob', ip: '81.20.4.11', otp: '482913', status: 'OK' },
      { id: 'l2', time: '13:30:14', user: 'bob', ip: '203.0.113.9', otp: '482913', status: 'OK', attack: 'Replay-Angriff' },
      { id: 'l3', time: '13:41:00', user: 'alice', ip: '198.51.100.7', otp: '000001', status: 'FAIL', attack: 'Brute Force' },
      { id: 'l4', time: '13:41:00', user: 'alice', ip: '198.51.100.7', otp: '000002', status: 'FAIL', attack: 'Brute Force' },
      { id: 'l5', time: '13:41:01', user: 'alice', ip: '198.51.100.7', otp: '000003', status: 'FAIL', attack: 'Brute Force' },
      { id: 'l6', time: '13:41:01', user: 'alice', ip: '198.51.100.7', otp: '000004', status: 'FAIL', attack: 'Brute Force' },
      { id: 'l7', time: '13:52:30', user: 'alex', ip: '92.11.80.3', otp: '771204', status: 'FAIL' },
      { id: 'l8', time: '13:52:45', user: 'alex', ip: '92.11.80.3', otp: '771240', status: 'OK' },
    ],
    explanation: [
      {
        list: [
          { term: 'Replay', text: 'Derselbe Code wurde 13 Sekunden später von einer anderen IP noch einmal akzeptiert. Der Server hätte ihn ablehnen müssen, weil ein TOTP-Code nur einmal gültig sein darf.' },
          { term: 'Brute Force', text: 'Fortlaufende Codes in Sekundenabständen.' },
          { term: 'Kein Angriff', text: 'Beim Fail um 13:52:30 hat sich Alex nur vertippt. Nicht jeder Fehlversuch ist ein Angriff.' },
        ],
      },
    ],
  },
  {
    id: 'jwt-attribute',
    moduleId: 'jwt',
    number: 2,
    title: 'Attribute zuordnen',
    type: 'bucket',
    hint: 'Der Header beschreibt nur, wie der Token technisch aufgebaut und signiert ist. Alles, was etwas über den Nutzer oder die Gültigkeit aussagt, ist ein Claim. Die Signatur ist kein lesbares Attribut, sondern ein berechneter Wert.',
    typeLabel: 'Drag & Drop',
    prompt: 'Ordne die Elemente den JWT-Bestandteilen zu.',
    buckets: [
      { id: 'header', label: 'Header', hint: 'Technische Angaben' },
      { id: 'payload', label: 'Payload', hint: 'Claims' },
      { id: 'signature', label: 'Signature', hint: 'Berechneter Wert' },
    ],
    items: [
      { id: 'name', label: '"name": "John Doe"', bucket: 'payload' },
      { id: 'email', label: '"email": "john.doe@example.com"', bucket: 'payload' },
      { id: 'alg', label: '"alg": "HS256"', bucket: 'header' },
      { id: 'sig', label: 'SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c', bucket: 'signature' },
      { id: 'typ', label: '"typ": "JWT"', bucket: 'header' },
      { id: 'iss', label: '"iss": "auth.finance-service-doe.com"', bucket: 'payload' },
      { id: 'aud', label: '"aud": "app.finance-service-doe.com"', bucket: 'payload' },
      { id: 'sub', label: '"sub": "1234567890"', bucket: 'payload' },
      { id: 'role', label: '"role": "ADMIN"', bucket: 'payload' },
      { id: 'kid', label: '"kid": "2026-12-key-1"', bucket: 'header' },
      { id: 'nbf', label: '"nbf": 1796472045', bucket: 'payload' },
      { id: 'iat', label: '"iat": 1796472000', bucket: 'payload' },
    ],
    explanation: [
      {
        title: 'Header enthält nur technische Angaben zum Token:',
        list: [
          { term: 'alg', text: 'gibt den Signaturalgorithmus an' },
          { term: 'typ', text: 'sagt, dass es sich um ein JWT handelt' },
          { term: 'kid', text: '(Key ID) nennt den Schlüssel, mit dem signiert wurde. Das ist wichtig, wenn ein Server mehrere Schlüssel nutzt, z. B. beim regelmäßigen Schlüsselwechsel.' },
        ],
      },
      {
        title: 'Payload enthält die Claims, also Aussagen über den Nutzer und den Token:',
        list: [
          { term: 'sub', text: '(Subject): wer der Nutzer ist, meist eine eindeutige ID' },
          { term: 'iss', text: '(Issuer): wer den Token ausgestellt hat' },
          { term: 'aud', text: '(Audience): für wen der Token bestimmt ist. Ein Server sollte Tokens ablehnen, die nicht für ihn gedacht sind.' },
          { term: 'iat / nbf', text: '(Issued At / Not Before): wann der Token ausgestellt wurde und ab wann er gilt' },
          { term: 'name, email, role', text: 'eigene Claims der Anwendung' },
        ],
      },
      {
        title: 'Signature hat keine Attribute.',
        text: 'Sie ist ein berechneter Wert aus Header, Payload und einem geheimen Schlüssel, der den Server nie verlässt. Dekodiert man sie, kommt kein lesbarer Text heraus.',
      },
    ],
  },
  {
    id: 'jwt-zeitstrahl',
    moduleId: 'jwt',
    number: 3,
    title: 'Ausstellung & Ablauf von Token',
    type: 'timeline',
    hint: 'Unix-Timestamps zählen Sekunden seit dem 1.1.1970 00:00 UTC. Rechne die Offsets in Minuten um (900 s = ? min) und beachte die Reihenfolge iat ≤ nbf < exp.',
    typeLabel: 'Zeitstrahl',
    prompt: 'Platziere iat, nbf und exp an der richtigen Stelle auf dem Zeitstrahl (UTC).',
    iat: 1_796_477_400,
    offsets: ['+900', '+1500'],
    start: 13 * 60 + 15,
    end: 14 * 60 + 5,
    step: 5,
    solution: { iat: 13 * 60 + 30, nbf: 13 * 60 + 45, exp: 13 * 60 + 55 },
    markers: [
      { id: 'iat', label: 'iat', description: 'Issued At' },
      { id: 'nbf', label: 'nbf', description: 'Not Before' },
      { id: 'exp', label: 'exp', description: 'Expiration' },
    ],
    explanation: [
      {
        text: 'JWT-Zeitangaben sind Unix-Timestamps, also die Sekunden seit dem 1.1.1970 um 00:00 UTC. 1796477400 entspricht dem 05.12.2026 um 13:30 UTC.',
      },
      {
        title: 'Die übrigen Werte ergeben sich daraus:',
        list: [
          { term: 'nbf', text: '= iat + 900 Sekunden (15 Minuten) = 13:45' },
          { term: 'exp', text: '= iat + 1500 Sekunden (25 Minuten) = 13:55' },
        ],
      },
      {
        title: 'Die drei Claims haben folgende Bedeutung:',
        list: [
          { term: 'iat', text: '(Issued At): Zeitpunkt der Ausstellung' },
          { term: 'nbf', text: '(Not Before): Vorher wird der Token nicht akzeptiert' },
          { term: 'exp', text: '(Expiration): Ab hier ist der Token ungültig' },
        ],
      },
      {
        text: 'Gültig ist der Token also nur im Fenster zwischen nbf und exp, hier 10 Minuten lang. Die Reihenfolge muss immer iat ≤ nbf < exp sein. exp ist wichtig, da sonst ein Token für immer gültig sein kann, wenn der Server ihn nicht nach einer festgelegten Zeit invalidiert.',
      },
    ],
  },
]

export function getQuiz (id: string) {
  return quizzes.find(q => q.id === id)
}

export function getModule (id: string) {
  return modules.find(m => m.id === id)
}

export function formatMinutes (minutes: number) {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
