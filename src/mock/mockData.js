export const MOCK_USER = {
  id: 'usr-101',
  name: 'Sarah Chen',
  email: 'sarah.chen@stanford.edu',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256',
  university: 'Stanford University',
  major: 'Molecular Biology & Computer Science',
  plan: 'Fall Semester Pass (Pro)',
  credits: 18,
  totalNotesGenerated: 34,
  studyHoursSaved: 46,
  upcomingExam: {
    subject: 'Organic Chemistry',
    daysLeft: 4,
  }
};

export const MOCK_NOTES = [
  {
    id: 'note-org-chem-1',
    subject: 'Organic Chemistry',
    topic: 'Nucleophilic Substitution Mechanisms (SN1 vs SN2)',
    class: 'CHEM 301',
    mode: 'Detailed',
    createdAt: '2026-09-10',
    difficulty: 'Critical',
    sections: [
      {
        heading: '1. Fundamental Reaction Energy Profiles',
        points: [
          'SN1 is a two-step unimolecular mechanism involving carbocation formation as the rate-determining step.',
          'SN2 is a one-step concerted bimolecular mechanism featuring simultaneous bond-breaking and bond-forming.',
          'Carbocation stability order for SN1: Tertiary (3°) > Secondary (2°) >> Primary (1°) > Methyl.',
          'Steric hindrance hindrance for SN2: Methyl > Primary (1°) > Secondary (2°) >> Tertiary (3°, unreactive).'
        ]
      },
      {
        heading: '2. Solvent Effects & Stereochemistry',
        points: [
          'Polar protic solvents (H2O, EtOH) stabilize carbocation intermediates via solvation, accelerating SN1.',
          'Polar aprotic solvents (DMSO, DMF, Acetone) increase nucleophile reactivity, favoring SN2.',
          'SN1 results in racemization due to planar carbocation geometry attacked from top or bottom face.',
          'SN2 results in complete Walden Inversion of stereochemistry at chiral reaction centers.'
        ]
      },
      {
        heading: '3. Nucleophile & Leaving Group Considerations',
        points: [
          'Strong neutral or anionic nucleophiles (I-, CN-, OH-) drive SN2 pathways independent of carbocation.',
          'Weak neutral nucleophiles (H2O, ROH) participate in solvolysis reactions under SN1 conditions.',
          'Good leaving groups (I- > Br- > Cl- > H2O) lower activation energy for both mechanism types.'
        ]
      }
    ],
    importantQuestions: [
      {
        question: 'Why do secondary alkyl halides undergo both SN1 and SN2 depending on solvent choice?',
        answer: 'Secondary carbocations have intermediate stability. Polar protic solvents favor carbocation ionization (SN1), while polar aprotic solvents enhance nucleophile strength for backside attack (SN2).'
      },
      {
        question: 'Explain why neopentyl bromide is virtually unreactive in SN2 reactions despite being a primary halide.',
        answer: 'Neopentyl bromide has extreme steric hindrance from the bulky tert-butyl group adjacent to the reaction center, blocking backside nucleophilic attack.'
      }
    ],
    charts: [
      {
        type: 'bar',
        title: 'Relative SN1 vs SN2 Reaction Rates by Substrate Type',
        data: [
          { label: 'Methyl', sn1: 0, sn2: 100 },
          { label: 'Primary (1°)', sn1: 1, sn2: 85 },
          { label: 'Secondary (2°)', sn1: 45, sn2: 45 },
          { label: 'Tertiary (3°)', sn1: 100, sn2: 0 }
        ]
      }
    ],
    diagrams: [
      {
        type: 'flowchart',
        title: 'Substitution Pathway Selection Tree',
        syntax: `graph TD
    A[Substrate Structure] -->|Tertiary 3°| B[SN1 Pathway]
    A -->|Primary 1°| C[SN2 Pathway]
    A -->|Secondary 2°| D{Solvent Type}
    D -->|Polar Protic| B
    D -->|Polar Aprotic| C`
      }
    ],
    revisionSummary: [
      'SN1 = 2 steps, carbocation intermediate, racemization, polar protic solvent, 3° > 2°.',
      'SN2 = 1 step concerted, backside attack, Walden inversion, polar aprotic solvent, 1° > 2°.',
      'Leaving group ability: I⁻ > Br⁻ > Cl⁻ > H₂O.'
    ]
  },
  {
    id: 'note-quantum-physics-2',
    subject: 'Quantum Physics',
    topic: 'Wave-Particle Duality & Schrödinger Equation',
    class: 'PHYS 210',
    mode: 'Exam Cram',
    createdAt: '2026-09-08',
    difficulty: 'Critical',
    sections: [
      {
        heading: '1. De Broglie Wavelength & Matter Waves',
        points: [
          'All moving matter exhibits wave characteristics given by λ = h / p = h / (mv).',
          'Macroscopic objects have imperceptibly small wavelengths, whereas subatomic particles display measurable interference.',
          'Davisson-Germer experiment proved electron diffraction off nickel crystal lattices.'
        ]
      },
      {
        heading: '2. Time-Independent Schrödinger Wave Equation',
        points: [
          'Equation: ĤΨ = EΨ, where Ĥ is the Hamiltonian operator (Kinetic + Potential Energy).',
          'Wavefunction Ψ(x) must be single-valued, continuous, and normalized: ∫|Ψ|² dx = 1.',
          '|Ψ(x)|² represents the probability density of finding a particle in space at position x.'
        ]
      }
    ],
    importantQuestions: [
      {
        question: 'What physical condition must a wave function satisfy to be considered physically acceptable?',
        answer: 'It must be square-integrable (normalizable), continuous, single-valued, and have continuous first derivatives.'
      }
    ],
    charts: [
      {
        type: 'line',
        title: 'Probability Density Distribution |Ψ|² in Infinite Potential Well (n=1 to 3)',
        data: [
          { position: '0%', n1: 0, n2: 0, n3: 0 },
          { position: '25%', n1: 50, n2: 100, n3: 50 },
          { position: '50%', n1: 100, n2: 0, n3: 100 },
          { position: '75%', n1: 50, n2: 100, n3: 50 },
          { position: '100%', n1: 0, n2: 0, n3: 0 }
        ]
      }
    ],
    diagrams: [
      {
        type: 'flowchart',
        title: 'Quantum Wavefunction Measurement Collapse',
        syntax: `graph LR
    A[Superposition State Ψ] --> B(Hamiltonian Operator Ĥ)
    B --> C[Eigenvalue E_n]
    B --> D[Observed State Ψ_n]`
      }
    ],
    revisionSummary: [
      'De Broglie: λ = h / mv.',
      'Schrödinger: ĤΨ = EΨ.',
      'Probability density: P(x) = |Ψ(x)|².'
    ]
  },
  {
    id: 'note-macro-3',
    subject: 'Macroeconomics',
    topic: 'IS-LM Model & Monetary Policy Multipliers',
    class: 'ECON 102',
    mode: 'Summary Bullet',
    createdAt: '2026-09-05',
    difficulty: 'Moderate',
    sections: [
      {
        heading: '1. IS Curve (Goods Market Equilibrium)',
        points: [
          'IS curve derives from Y = C(Y-T) + I(r) + G.',
          'Downward sloping because higher interest rates reduce investment and national income.',
          'Fiscal expansion (G↑ or T↓) shifts the IS curve to the right.'
        ]
      },
      {
        heading: '2. LM Curve (Money Market Equilibrium)',
        points: [
          'LM curve derives from M/P = L(r, Y).',
          'Upward sloping because higher income increases money demand, driving interest rates up.',
          'Monetary expansion (M↑) shifts LM curve to the right.'
        ]
      }
    ],
    importantQuestions: [
      {
        question: 'Explain the liquidity trap phenomenon in the IS-LM framework.',
        answer: 'In a liquidity trap, interest rates approach zero and the LM curve becomes horizontal. Monetary policy loses effectiveness as cash increases provide no further interest rate reduction.'
      }
    ],
    charts: [
      {
        type: 'bar',
        title: 'Fiscal vs Monetary Multiplier Impact on GDP',
        data: [
          { scenario: 'Baseline', gdp: 100 },
          { scenario: '+10% Gov Spend (IS)', gdp: 125 },
          { scenario: '+10% Money Supply (LM)', gdp: 118 },
          { scenario: 'Combined Stimulus', gdp: 145 }
        ]
      }
    ],
    diagrams: [
      {
        type: 'flowchart',
        title: 'Central Bank Policy Transmission Mechanism',
        syntax: `graph TD
    A[Central Bank Buys Bonds] --> B[Money Supply M↑]
    B --> C[Interest Rates r↓]
    C --> D[Investment I↑ & Consumption C↑]
    D --> E[Aggregate Output Y↑]`
      }
    ],
    revisionSummary: [
      'IS = Goods market (Downward slope), shifts with fiscal policy G, T.',
      'LM = Money market (Upward slope), shifts with monetary policy M.',
      'Equilibrium intersection determines r* and Y*.'
    ]
  }
];

export const MOCK_QUIZZES = [
  {
    id: 'quiz-1',
    topic: 'Organic Chemistry - SN1 & SN2 Mastery',
    difficulty: 'Hard',
    totalQuestions: 4,
    score: 0,
    questions: [
      {
        question: 'Which factor is most responsible for stabilizing an SN1 carbocation intermediate?',
        options: [
          'Hyperconjugation and alkyl group electron donation',
          'Steric hindrance at the backside position',
          'Polar aprotic solvent dipole interactions',
          'High concentration of strong nucleophile'
        ],
        correctAnswerIndex: 0,
        explanation: 'Alkyl groups donate electron density to the vacant p-orbital of the carbocation through hyperconjugation and inductive effects.'
      },
      {
        question: 'What stereochemical outcome occurs when an optically active chiral 2-bromobutane reacts via an SN2 mechanism?',
        options: [
          'Racemic mixture (50:50 R/S)',
          'Complete inversion of configuration (Walden Inversion)',
          'Retention of original configuration',
          'Formation of an achiral meso compound'
        ],
        correctAnswerIndex: 1,
        explanation: 'SN2 proceeds via concerted backside attack, causing inversion of configuration at the stereocenter.'
      },
      {
        question: 'Which solvent is optimal for accelerating an SN2 reaction involving sodium azide (NaN3)?',
        options: [
          'Water (H2O)',
          'Ethanol (EtOH)',
          'Dimethyl sulfoxide (DMSO)',
          'Acetic acid (CH3COOH)'
        ],
        correctAnswerIndex: 2,
        explanation: 'DMSO is a polar aprotic solvent. It solvates cations without hydrogen-bonding to the azide nucleophile, leaving it unencumbered for rapid attack.'
      },
      {
        question: 'Rank the following leaving groups from best to worst in substitution reactions: Cl⁻, I⁻, Br⁻, H₂O.',
        options: [
          'H₂O > I⁻ > Br⁻ > Cl⁻',
          'I⁻ > Br⁻ > Cl⁻ > H₂O (Wait, H₂O is better than halide ions in neutral form)',
          'I⁻ > Br⁻ > Cl⁻ > F⁻',
          'Cl⁻ > Br⁻ > I⁻ > H₂O'
        ],
        correctAnswerIndex: 2,
        explanation: 'Weak bases make excellent leaving groups. Iodide (I⁻) is the largest halide with the most conjugate acidity, making it an outstanding leaving group.'
      }
    ]
  },
  {
    id: 'quiz-2',
    topic: 'Quantum Wave Mechanics & Operators',
    difficulty: 'Medium',
    totalQuestions: 3,
    score: 0,
    questions: [
      {
        question: 'What does the integral ∫|Ψ(x)|² dx = 1 physically represent?',
        options: [
          'The energy conservation of the wave packet',
          'Normalisation condition (100% probability particle exists in space)',
          'The uncertainty product of position and momentum',
          'The spatial frequency spectrum of the electron'
        ],
        correctAnswerIndex: 1,
        explanation: 'Normalisation ensures the total probability of finding the particle anywhere in the entire space equals 1 (certainty).'
      },
      {
        question: 'According to De Broglie, doubling a particle\'s velocity will result in:',
        options: [
          'Doubling its wavelength',
          'Halving its wavelength',
          'Quadrupling its wavelength',
          'No change in wavelength'
        ],
        correctAnswerIndex: 1,
        explanation: 'λ = h / (mv). Inverse relationship means doubling velocity (v) cuts the wavelength (λ) in half.'
      },
      {
        question: 'In an infinite square potential well, the ground state (n=1) energy is non-zero because:',
        options: [
          'Thermal energy from surroundings',
          'Heisenberg uncertainty principle forbids E = 0 (zero momentum uncertainty would mean infinite position uncertainty)',
          'Electron spin contribution',
          'Relativistic correction'
        ],
        correctAnswerIndex: 1,
        explanation: 'Zero energy would mean p = 0 and Δp = 0, violating ΔxΔp ≥ ℏ/2 within a confined space L.'
      }
    ]
  }
];

export const MOCK_FLASHCARD_DECKS = [
  {
    id: 'deck-1',
    topic: 'Organic Chemistry High-Yield Reactions',
    cards: [
      {
        id: 'card-1',
        question: 'What is Walden Inversion?',
        answer: 'The inversion of stereochemical configuration at a chiral carbon that occurs during an SN2 concerted backside attack.',
        status: 'learning'
      },
      {
        id: 'card-2',
        question: 'What is the rate equation for an SN1 reaction?',
        answer: 'Rate = k[Alkyl Halide]. It is first-order unimolecular and independent of nucleophile concentration.',
        status: 'mastered'
      },
      {
        id: 'card-3',
        question: 'Define Polar Protic Solvent with 2 examples.',
        answer: 'A solvent capable of hydrogen bonding due to O-H or N-H bonds. Examples: Water (H₂O), Ethanol (EtOH), Methanol (MeOH).',
        status: 'learning'
      },
      {
        id: 'card-4',
        question: 'Why are tertiary alkyl halides unreactive in SN2?',
        answer: 'Steric crowding around the alpha-carbon physically blocks the nucleophile from approaching the C-X anti-bonding orbital (σ*).',
        status: 'mastered'
      },
      {
        id: 'card-5',
        question: 'What rearranges during SN1 reactions?',
        answer: 'Carbocation intermediates can undergo 1,2-hydride shifts or 1,2-alkyl shifts to form more stable 3° carbocations.',
        status: 'learning'
      }
    ]
  },
  {
    id: 'deck-2',
    topic: 'Quantum Physics Fundamental Postulates',
    cards: [
      {
        id: 'card-q1',
        question: 'State De Broglie Equation.',
        answer: 'λ = h / p = h / (mv), linking wave characteristics (λ) with particle momentum (p).',
        status: 'mastered'
      },
      {
        id: 'card-q2',
        question: 'What is the Hamiltonian Operator Ĥ?',
        answer: 'The total energy operator in quantum mechanics, representing Kinetic Energy (-ℏ²/2m ∇²) + Potential Energy V(r).',
        status: 'learning'
      },
      {
        id: 'card-q3',
        question: 'Define Heisenberg Uncertainty Principle.',
        answer: 'Δx · Δp ≥ ℏ/2. Canonical conjugate variables (position & momentum) cannot be simultaneously measured with arbitrary precision.',
        status: 'learning'
      }
    ]
  }
];

export const MOCK_BILLING_HISTORY = [
  { id: 'inv-2026-09', date: 'Sep 01, 2026', plan: 'Fall Semester Pass (Pro)', amount: '$29.00', status: 'Paid', receipt: '#' },
  { id: 'inv-2026-08', date: 'Aug 01, 2026', plan: 'Monthly Credit Top-up (50 Credits)', amount: '$12.00', status: 'Paid', receipt: '#' },
  { id: 'inv-2026-05', date: 'May 15, 2026', plan: 'Spring Exam Pass', amount: '$29.00', status: 'Paid', receipt: '#' }
];
