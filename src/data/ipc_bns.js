// COMPREHENSIVE IPC AND BNS DATABASE
// Indian Penal Code (IPC) 1860 and Bharatiya Nyaya Sanhita (BNS) 2023

export const categories = [
  'All',
  'General Explanations',
  'Offences Against State',
  'Offences Against Public Tranquility',
  'Offences by Public Servants',
  'Offences Against Public Justice',
  'Offences Against Public Health',
  'Offences Against Body',
  'Sexual Offences',
  'Offences Against Property',
  'Criminal Breach of Trust',
  'Fraud & Cheating',
  'Forgery',
  'Marriage Offences',
  'Defamation & Criminal Intimidation',
  'Kidnapping & Abduction',
  'Offences Against Women',
  'Offences Relating to Religion',
  'Offences Relating to Documents',
  'Attempt to Commit Offences',
  'Offences Relating to Elections',
  'Offences Relating to Armed Forces',
  'Miscellaneous'
];

export const ipcSections = [
  // ===== CHAPTER I: PRELIMINARY (Sections 1-5) =====
  {
    id: 'ipc-1',
    number: '1',
    act: 'IPC',
    title: 'Title and extent of operation of the Code',
    description: 'This Act shall be called the Indian Penal Code, and shall extend to the whole of India except the State of Jammu and Kashmir.',
    punishment: 'N/A (Definitional)',
    category: 'General Explanations',
    tags: ['title', 'extent', 'application', 'jurisdiction']
  },
  {
    id: 'ipc-2',
    number: '2',
    act: 'IPC',
    title: 'Punishment of offences committed within India',
    description: 'Every person shall be liable to punishment under this Code and not otherwise for every act or omission contrary to the provisions thereof, of which he shall be guilty within India.',
    punishment: 'N/A (Jurisdictional)',
    category: 'General Explanations',
    tags: ['punishment', 'jurisdiction', 'within india']
  },
  {
    id: 'ipc-3',
    number: '3',
    act: 'IPC',
    title: 'Punishment of offences committed beyond India',
    description: 'Any person liable by any Indian law to be tried for an offence committed beyond India shall be dealt with according to the provisions of this Code for any act committed beyond India in the same manner as if such act had been committed within India.',
    punishment: 'N/A (Jurisdictional)',
    category: 'General Explanations',
    tags: ['extraterritorial', 'beyond india', 'jurisdiction']
  },
  {
    id: 'ipc-4',
    number: '4',
    act: 'IPC',
    title: 'Extension of Code to extra-territorial offences',
    description: 'The provisions of this Code apply also to any offence committed by any citizen of India in any place without and beyond India; any person on any ship or aircraft registered in India wherever it may be; any person in any place without and beyond India committing offence targeting a computer resource located in India.',
    punishment: 'N/A (Jurisdictional)',
    category: 'General Explanations',
    tags: ['extraterritorial', 'citizen abroad', 'ship', 'aircraft']
  },
  {
    id: 'ipc-5',
    number: '5',
    act: 'IPC',
    title: 'Certain laws not to be affected by this Act',
    description: 'Nothing in this Act shall affect the provisions of any Act for punishing mutiny and desertion of officers, soldiers, sailors or airmen in the service of the Government of India or the provisions of any special or local law.',
    punishment: 'N/A (Saving clause)',
    category: 'General Explanations',
    tags: ['saving clause', 'special law', 'military']
  },

  // ===== CHAPTER II: GENERAL EXPLANATIONS (Sections 6-52A) =====
  {
    id: 'ipc-6',
    number: '6',
    act: 'IPC',
    title: 'Definitions in the Code to be understood subject to exceptions',
    description: 'Throughout this Code every definition of an offence, every penal provision, and every illustration of every such definition or penal provision, shall be understood subject to the exceptions contained in the Chapter entitled "General Exceptions", though those exceptions are not repeated in such definition, penal provision, or illustration.',
    punishment: 'N/A (Interpretive)',
    category: 'General Explanations',
    tags: ['definitions', 'general exceptions']
  },
  {
    id: 'ipc-34',
    number: '34',
    act: 'IPC',
    title: 'Acts done by several persons in furtherance of common intention',
    description: 'When a criminal act is done by several persons in furtherance of the common intention of all, each of such persons is liable for that act in the same manner as if it were done by him alone. Common intention implies a pre-arranged plan and prior meeting of minds of all the persons involved.',
    punishment: 'Same as the principal offence committed',
    category: 'General Explanations',
    tags: ['common intention', 'joint liability', 'criminal act', 'several persons']
  },
  {
    id: 'ipc-35',
    number: '35',
    act: 'IPC',
    title: 'When such an act is criminal by reason of its being done with a criminal knowledge or intention',
    description: 'Whenever an act, which is criminal only by reason of its being done with a criminal knowledge or intention, is done by several persons, each of such persons who joins in the act with such knowledge or intention is liable for the act in the same manner as if the act were done by him alone with that knowledge or intention.',
    punishment: 'Same as the principal offence committed',
    category: 'General Explanations',
    tags: ['criminal knowledge', 'intention', 'joint act']
  },

  // ===== CHAPTER III: PUNISHMENTS (Sections 53-75) =====
  {
    id: 'ipc-53',
    number: '53',
    act: 'IPC',
    title: 'Punishments',
    description: 'The punishments to which offenders are liable under the provisions of this Code are: First — Death; Secondly — Imprisonment for life; Thirdly — Imprisonment, which is of two descriptions, namely: Rigorous (with hard labour) and Simple; Fourthly — Forfeiture of property; Fifthly — Fine.',
    punishment: 'N/A (Definitional)',
    category: 'General Explanations',
    tags: ['punishment types', 'death', 'imprisonment', 'fine', 'forfeiture']
  },

  // ===== CHAPTER IV: GENERAL EXCEPTIONS (Sections 76-106) =====
  {
    id: 'ipc-76',
    number: '76',
    act: 'IPC',
    title: 'Act done by a person bound, or by mistake of fact believing himself bound, by law',
    description: 'Nothing is an offence which is done by a person who is, or who by reason of a mistake of fact and not by reason of a mistake of law in good faith believes himself to be, bound by law to do it.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['mistake of fact', 'good faith', 'bound by law', 'defence']
  },
  {
    id: 'ipc-79',
    number: '79',
    act: 'IPC',
    title: 'Act done by a person justified, or by mistake of fact believing himself justified, by law',
    description: 'Nothing is an offence which is done by any person who is justified by law, or who by reason of a mistake of fact and not by reason of a mistake of law in good faith, believes himself to be justified by law, in doing it.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['justified by law', 'good faith', 'mistake of fact', 'defence']
  },
  {
    id: 'ipc-80',
    number: '80',
    act: 'IPC',
    title: 'Accident in doing a lawful act',
    description: 'Nothing is an offence which is done by accident or misfortune, and without any criminal intention or knowledge in the doing of a lawful act in a lawful manner by lawful means and with proper care and caution.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['accident', 'misfortune', 'lawful act', 'defence']
  },
  {
    id: 'ipc-84',
    number: '84',
    act: 'IPC',
    title: 'Act of a person of unsound mind',
    description: 'Nothing is an offence which is done by a person who, at the time of doing it, by reason of unsoundness of mind, is incapable of knowing the nature of the act, or that he is doing what is either wrong or contrary to law.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['unsound mind', 'insanity', 'incapacity', 'defence', 'mental illness']
  },
  {
    id: 'ipc-96',
    number: '96',
    act: 'IPC',
    title: 'Things done in private defence',
    description: 'Nothing is an offence which is done in the exercise of the right of private defence. Every person has a right to defend his own body, and the body of any other person, against any offence affecting the human body, and the property of himself or of any other person, against any act which is an offence falling under the definition of theft, robbery, mischief or criminal trespass.',
    punishment: 'N/A (Right of Private Defence)',
    category: 'General Explanations',
    tags: ['private defence', 'self defence', 'right', 'body', 'property']
  },
  {
    id: 'ipc-100',
    number: '100',
    act: 'IPC',
    title: 'When the right of private defence of the body extends to causing death',
    description: 'The right of private defence of the body extends to the voluntary causing of death or of any other harm to the assailant under the following circumstances: assault reasonably causing apprehension of death, assault with intention of committing rape, assault with intention of gratifying unnatural lust, assault with intention of kidnapping or abducting, assault with intention of wrongfully confining a person under circumstances which may reasonably cause apprehension that the person will be unable to have recourse to public authorities for his release, or act of throwing or administering acid.',
    punishment: 'N/A (Right of Private Defence)',
    category: 'General Explanations',
    tags: ['private defence', 'causing death', 'self defence', 'right to kill']
  },

  // ===== CHAPTER V: ABETMENT (Sections 107-120) =====
  {
    id: 'ipc-107',
    number: '107',
    act: 'IPC',
    title: 'Abetment of a thing',
    description: 'A person abets the doing of a thing who: First — Instigates any person to do that thing; or Secondly — Engages with one or more other person or persons in any conspiracy for the doing of that thing, if an act or illegal omission takes place in pursuance of that conspiracy; or Thirdly — Intentionally aids, by any act or illegal omission, the doing of that thing.',
    punishment: 'Same as punishment for the offence abetted (Section 109)',
    category: 'General Explanations',
    tags: ['abetment', 'instigation', 'conspiracy', 'aiding']
  },
  {
    id: 'ipc-109',
    number: '109',
    act: 'IPC',
    title: 'Punishment of abetment if the act abetted is committed',
    description: 'Whoever abets any offence shall, if the act abetted is committed in consequence of the abetment, and no express provision is made by this Code for the punishment of such abetment, be punished with the punishment provided for the offence.',
    punishment: 'Same punishment as provided for the offence abetted',
    category: 'General Explanations',
    tags: ['abetment', 'punishment', 'consequence']
  },
  {
    id: 'ipc-110',
    number: '110',
    act: 'IPC',
    title: 'Punishment of abetment if person abetted does act with different intention',
    description: 'Whoever abets the commission of an offence shall, if the person abetted does the act with a different intention or knowledge from that of the abettor, be punished with the punishment provided for the offence which would have been committed if the act had been done with the intention or knowledge of the abettor and with no other.',
    punishment: 'Punishment for the offence as if done with abettor\'s intention',
    category: 'General Explanations',
    tags: ['abetment', 'different intention', 'punishment']
  },

  // ===== CHAPTER VA: CRIMINAL CONSPIRACY (Sections 120A-120B) =====
  {
    id: 'ipc-120A',
    number: '120A',
    act: 'IPC',
    title: 'Definition of criminal conspiracy',
    description: 'When two or more persons agree to do, or cause to be done, an illegal act, or an act which is not illegal by illegal means, such an agreement is designated a criminal conspiracy. No agreement except an agreement to commit an offence shall amount to a criminal conspiracy unless some act besides the agreement is done by one or more parties.',
    punishment: 'N/A (Definitional — see Section 120B for punishment)',
    category: 'General Explanations',
    tags: ['criminal conspiracy', 'agreement', 'illegal act']
  },
  {
    id: 'ipc-120B',
    number: '120B',
    act: 'IPC',
    title: 'Punishment of criminal conspiracy',
    description: 'Whoever is a party to a criminal conspiracy to commit an offence punishable with death, imprisonment for life, or rigorous imprisonment for a term of two years or upwards, shall, where no express provision is made in this Code for the punishment of such a conspiracy, be punished in the same manner as if he had abetted such offence.',
    punishment: 'Same as abetment of the offence; if conspiracy to commit offence punishable with less than 2 years RI — imprisonment up to 6 months, or fine, or both',
    category: 'General Explanations',
    tags: ['criminal conspiracy', 'punishment', 'abetment']
  },

  // ===== CHAPTER VI: OFFENCES AGAINST THE STATE (Sections 121-130) =====
  {
    id: 'ipc-121',
    number: '121',
    act: 'IPC',
    title: 'Waging, or attempting to wage war, or abetting waging of war, against the Government of India',
    description: 'Whoever wages war against the Government of India, or attempts to wage such war, or abets the waging of such war, shall be punished with death, or imprisonment for life and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life and fine',
    category: 'Offences Against State',
    tags: ['war', 'government of india', 'sedition', 'treason', 'death penalty']
  },
  {
    id: 'ipc-121A',
    number: '121A',
    act: 'IPC',
    title: 'Conspiracy to commit offences punishable by section 121',
    description: 'Whoever within or without India conspires to commit any of the offences punishable by section 121, or conspires to overawe, by means of criminal force or the show of criminal force, the Central Government or any State Government, shall be punished with imprisonment for life, or with imprisonment of either description which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Against State',
    tags: ['conspiracy', 'war', 'government', 'criminal force']
  },
  {
    id: 'ipc-122',
    number: '122',
    act: 'IPC',
    title: 'Collecting arms, etc., with intention of waging war against the Government of India',
    description: 'Whoever collects men, arms or ammunition or otherwise prepares to wage war with the intention of either waging or being prepared to wage war against the Government of India, shall be punished with imprisonment for life or imprisonment of either description for a term not exceeding ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Against State',
    tags: ['collecting arms', 'war preparation', 'ammunition']
  },
  {
    id: 'ipc-124',
    number: '124',
    act: 'IPC',
    title: 'Assaulting President, Governor, etc., with intent to compel or restrain the exercise of any lawful power',
    description: 'Whoever, with the intention of inducing or compelling the President of India, or the Governor of any State, to exercise or refrain from exercising in any manner any of the lawful powers of such President or Governor, assaults or wrongfully restrains, or attempts wrongfully to restrain, or overawes, by means of criminal force or the show of criminal force, or attempts so to overawe, such President or Governor, shall be punished.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Offences Against State',
    tags: ['assault', 'president', 'governor', 'compel', 'restrain']
  },
  {
    id: 'ipc-124A',
    number: '124A',
    act: 'IPC',
    title: 'Sedition',
    description: 'Whoever by words, either spoken or written, or by signs, or by visible representation, or otherwise, brings or attempts to bring into hatred or contempt, or excites or attempts to excite disaffection towards the Government established by law in India, shall be punished. Explanation — Comments expressing disapprobation of the measures of the Government with a view to obtain their alteration by lawful means, without exciting hatred, contempt or disaffection, do not constitute an offence.',
    punishment: 'Imprisonment for life, or imprisonment up to 3 years with fine, or fine',
    category: 'Offences Against State',
    tags: ['sedition', 'disaffection', 'government', 'hatred', 'contempt', 'free speech']
  },

  // ===== OFFENCES RELATING TO THE ARMY, NAVY AND AIR FORCE (131-140) =====
  {
    id: 'ipc-131',
    number: '131',
    act: 'IPC',
    title: 'Abetting mutiny, or attempting to seduce a soldier, sailor or airman from his duty',
    description: 'Whoever abets the committing of mutiny by an officer, soldier, sailor or airman, in the Army, Navy or Air Force of the Government of India or attempts to seduce any such officer, soldier, sailor or airman from his allegiance or his duty, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Relating to Armed Forces',
    tags: ['mutiny', 'army', 'navy', 'air force', 'seduce from duty']
  },

  // ===== CHAPTER VIII: OFFENCES AGAINST PUBLIC TRANQUILITY (141-160) =====
  {
    id: 'ipc-141',
    number: '141',
    act: 'IPC',
    title: 'Unlawful assembly',
    description: 'An assembly of five or more persons is designated an "unlawful assembly" if the common object of the persons composing that assembly is: to overawe by criminal force the Central or State Government, or Parliament, or Legislature; to resist execution of law or legal process; to commit mischief or criminal trespass; to enforce any right or supposed right by means of criminal force; or to compel any person to do or omit to do what he is not legally bound to do.',
    punishment: 'N/A (Definitional — see Section 143 for punishment)',
    category: 'Offences Against Public Tranquility',
    tags: ['unlawful assembly', 'five persons', 'criminal force', 'common object']
  },
  {
    id: 'ipc-143',
    number: '143',
    act: 'IPC',
    title: 'Punishment for being a member of an unlawful assembly',
    description: 'Whoever is a member of an unlawful assembly, shall be punished with imprisonment of either description for a term which may extend to six months, or with fine, or with both.',
    punishment: 'Imprisonment up to 6 months, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['unlawful assembly', 'member', 'punishment']
  },
  {
    id: 'ipc-144',
    number: '144',
    act: 'IPC',
    title: 'Joining unlawful assembly armed with deadly weapon',
    description: 'Whoever, being armed with any deadly weapon, or with anything which, used as a weapon of offence, is likely to cause death, is a member of an unlawful assembly, shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['unlawful assembly', 'armed', 'deadly weapon']
  },
  {
    id: 'ipc-146',
    number: '146',
    act: 'IPC',
    title: 'Rioting',
    description: 'Whenever force or violence is used by an unlawful assembly, or by any member thereof, in prosecution of the common object of such assembly, every member of such assembly is guilty of the offence of rioting.',
    punishment: 'N/A (Definitional — see Section 147 for punishment)',
    category: 'Offences Against Public Tranquility',
    tags: ['rioting', 'unlawful assembly', 'force', 'violence']
  },
  {
    id: 'ipc-147',
    number: '147',
    act: 'IPC',
    title: 'Punishment for rioting',
    description: 'Whoever is guilty of rioting, shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['rioting', 'punishment']
  },
  {
    id: 'ipc-148',
    number: '148',
    act: 'IPC',
    title: 'Rioting, armed with deadly weapon',
    description: 'Whoever is guilty of rioting, being armed with a deadly weapon or with anything which, used as a weapon of offence, is likely to cause death, shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['rioting', 'armed', 'deadly weapon']
  },
  {
    id: 'ipc-149',
    number: '149',
    act: 'IPC',
    title: 'Every member of unlawful assembly guilty of offence committed in prosecution of common object',
    description: 'If an offence is committed by any member of an unlawful assembly in prosecution of the common object of that assembly, or such as the members of that assembly knew to be likely to be committed in prosecution of that object, every person who, at the time of the committing of that offence, is a member of the same assembly, is guilty of that offence.',
    punishment: 'Same as the offence committed by any member',
    category: 'Offences Against Public Tranquility',
    tags: ['common object', 'unlawful assembly', 'vicarious liability', 'constructive liability']
  },
  {
    id: 'ipc-153A',
    number: '153A',
    act: 'IPC',
    title: 'Promoting enmity between different groups on grounds of religion, race, place of birth, residence, language, etc.',
    description: 'Whoever by words, either spoken or written, or by signs or by visible representations or otherwise, promotes or attempts to promote, on grounds of religion, race, place of birth, residence, language, caste or community or any other ground whatsoever, disharmony or feelings of enmity, hatred or ill-will between different religious, racial, language or regional groups or castes or communities, shall be punished.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['enmity', 'religion', 'race', 'caste', 'community', 'hatred', 'disharmony']
  },

  // ===== CHAPTER IX: OFFENCES BY PUBLIC SERVANTS (161-171) =====
  {
    id: 'ipc-166',
    number: '166',
    act: 'IPC',
    title: 'Public servant disobeying law, with intent to cause injury to any person',
    description: 'Whoever, being a public servant, knowingly disobeys any direction of the law as to the way in which he is to conduct himself as such public servant, intending to cause, or knowing it to be likely that he will, by such disobedience, cause injury to any person, shall be punished.',
    punishment: 'Simple imprisonment up to 1 year, or fine, or both',
    category: 'Offences by Public Servants',
    tags: ['public servant', 'disobedience', 'injury', 'direction of law']
  },
  {
    id: 'ipc-167',
    number: '167',
    act: 'IPC',
    title: 'Public servant framing an incorrect document with intent to cause injury',
    description: 'Whoever, being a public servant, and being, as such public servant, charged with the preparation or translation of any document or electronic record, frames, prepares or translates that document or electronic record in a manner which he knows or believes to be incorrect, intending thereby to cause or knowing it to be likely that he may thereby cause injury to any person, shall be punished.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences by Public Servants',
    tags: ['public servant', 'incorrect document', 'fraud', 'injury']
  },
  {
    id: 'ipc-170',
    number: '170',
    act: 'IPC',
    title: 'Personating a public servant',
    description: 'Whoever pretends to hold any particular office as a public servant, knowing that he does not hold such office or falsely personates any other person holding such office, and in such assumed character does or attempts to do any act under colour of such office, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences by Public Servants',
    tags: ['personation', 'public servant', 'impersonation', 'false identity']
  },

  // ===== CHAPTER X: CONTEMPTS OF LAWFUL AUTHORITY (172-190) =====
  {
    id: 'ipc-172',
    number: '172',
    act: 'IPC',
    title: 'Absconding to avoid service of summons or other proceeding',
    description: 'Whoever absconds in order to avoid being served with a summons, notice or order proceeding from any public servant legally competent to issue such summons, notice or order, shall be punished.',
    punishment: 'Simple imprisonment up to 1 month, or fine up to ₹500, or both',
    category: 'Offences Against Public Justice',
    tags: ['absconding', 'summons', 'notice', 'public servant']
  },
  {
    id: 'ipc-176',
    number: '176',
    act: 'IPC',
    title: 'Omission to give notice or information to public servant',
    description: 'Whoever, being legally bound to give any notice or to furnish information on any subject to any public servant, as such, intentionally omits to give such notice or to furnish such information in the manner and at the time required by law, shall be punished.',
    punishment: 'Simple imprisonment up to 1 month, or fine up to ₹1500, or both; if bound to give information about commission of offence — simple imprisonment up to 6 months, or fine up to ₹1000, or both',
    category: 'Offences Against Public Justice',
    tags: ['notice', 'information', 'public servant', 'omission']
  },

  // ===== CHAPTER XI: FALSE EVIDENCE AND OFFENCES AGAINST PUBLIC JUSTICE (191-229A) =====
  {
    id: 'ipc-191',
    number: '191',
    act: 'IPC',
    title: 'Giving false evidence',
    description: 'Whoever, being legally bound by an oath or by an express provision of law to state the truth, or being bound by law to make a declaration upon any subject, makes any statement which is false, and which he either knows or believes to be false or does not believe to be true, is said to give false evidence.',
    punishment: 'N/A (Definitional — see Sections 193-195 for punishment)',
    category: 'Offences Against Public Justice',
    tags: ['false evidence', 'perjury', 'oath', 'statement']
  },
  {
    id: 'ipc-193',
    number: '193',
    act: 'IPC',
    title: 'Punishment for false evidence',
    description: 'Whoever intentionally gives false evidence in any stage of a judicial proceeding, or fabricates false evidence for the purpose of being used in any stage of a judicial proceeding, shall be punished. If given in any other case, shall be punished with lesser punishment.',
    punishment: 'Imprisonment up to 7 years and fine; in non-judicial proceedings — imprisonment up to 3 years and fine',
    category: 'Offences Against Public Justice',
    tags: ['false evidence', 'perjury', 'punishment', 'judicial proceeding']
  },
  {
    id: 'ipc-195',
    number: '195',
    act: 'IPC',
    title: 'Giving or fabricating false evidence with intent to procure conviction of offence punishable with imprisonment for life or imprisonment',
    description: 'Whoever gives or fabricates false evidence intending thereby to cause, or knowing it to be likely that he will thereby cause, any person to be convicted of an offence which is capital by the law for the time being in force, or is not capital but punishable with imprisonment for life or imprisonment for seven years or upwards, shall be punished.',
    punishment: 'Same punishment as for the offence sought to be proven; if innocent person is convicted and executed — death or imprisonment for life',
    category: 'Offences Against Public Justice',
    tags: ['false evidence', 'fabrication', 'conviction', 'capital offence']
  },
  {
    id: 'ipc-201',
    number: '201',
    act: 'IPC',
    title: 'Causing disappearance of evidence of offence, or giving false information to screen offender',
    description: 'Whoever, knowing or having reason to believe that an offence has been committed, causes any evidence of the commission of that offence to disappear, with the intention of screening the offender from legal punishment, or with that intention gives any information respecting the offence which he knows or believes to be false, shall be punished.',
    punishment: 'If offence is punishable with death — imprisonment up to 7 years and fine; if punishable with imprisonment for life or 10+ years — imprisonment up to 3 years and fine; in other cases — imprisonment up to one-fourth of longest term and fine',
    category: 'Offences Against Public Justice',
    tags: ['evidence tampering', 'disappearance', 'screening offender', 'false information']
  },
  {
    id: 'ipc-211',
    number: '211',
    act: 'IPC',
    title: 'False charge of offence made with intent to injure',
    description: 'Whoever, with intent to cause injury to any person, institutes or causes to be instituted any criminal proceeding against that person, or falsely charges any person with having committed an offence, knowing that there is no just or lawful ground for such proceeding or charge against that person, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both; if false charge of offence punishable with death, imprisonment for life, or imprisonment for 7+ years — imprisonment up to 7 years and fine',
    category: 'Offences Against Public Justice',
    tags: ['false charge', 'false case', 'malicious prosecution', 'injury']
  },

  // ===== CHAPTER XIV: OFFENCES AFFECTING PUBLIC HEALTH (268-278) =====
  {
    id: 'ipc-268',
    number: '268',
    act: 'IPC',
    title: 'Public nuisance',
    description: 'A person is guilty of a public nuisance who does any act or is guilty of an illegal omission which causes any common injury, danger or annoyance to the public or to the people in general who dwell or occupy property in the vicinity, or which must necessarily cause injury, obstruction, danger or annoyance to persons who may have occasion to use any public right.',
    punishment: 'N/A (Definitional — see Section 290 for punishment)',
    category: 'Offences Against Public Health',
    tags: ['public nuisance', 'common injury', 'danger', 'annoyance']
  },
  {
    id: 'ipc-269',
    number: '269',
    act: 'IPC',
    title: 'Negligent act likely to spread infection of disease dangerous to life',
    description: 'Whoever unlawfully or negligently does any act which is, and which he knows or has reason to believe to be, likely to spread the infection of any disease dangerous to life, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine, or both',
    category: 'Offences Against Public Health',
    tags: ['infectious disease', 'negligence', 'spreading infection', 'public health']
  },
  {
    id: 'ipc-270',
    number: '270',
    act: 'IPC',
    title: 'Malignant act likely to spread infection of disease dangerous to life',
    description: 'Whoever malignantly does any act which is, and which he knows or has reason to believe to be, likely to spread the infection of any disease dangerous to life, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Public Health',
    tags: ['malignant act', 'spreading infection', 'disease', 'public health']
  },
  {
    id: 'ipc-272',
    number: '272',
    act: 'IPC',
    title: 'Adulteration of food or drink intended for sale',
    description: 'Whoever adulterates any article of food or drink, so as to make such article noxious as food or drink, intending to sell such article as food or drink, or knowing it to be likely that the same will be sold as food or drink, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹1000, or both',
    category: 'Offences Against Public Health',
    tags: ['adulteration', 'food', 'drink', 'sale', 'noxious']
  },
  {
    id: 'ipc-274',
    number: '274',
    act: 'IPC',
    title: 'Adulteration of drugs',
    description: 'Whoever adulterates any drug or medical preparation in such a manner as to lessen the efficacy or change the operation of such drug or medical preparation, or to make it noxious, intending that it shall be sold or used for, or knowing it to be likely that it will be sold or used for, any medicinal purpose, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹1000, or both',
    category: 'Offences Against Public Health',
    tags: ['adulteration', 'drugs', 'medical preparation', 'noxious']
  },
  {
    id: 'ipc-279',
    number: '279',
    act: 'IPC',
    title: 'Rash driving or riding on a public way',
    description: 'Whoever drives any vehicle, or rides, on any public way in a manner so rash or negligent as to endanger human life, or to be likely to cause hurt or injury to any other person, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹1000, or both',
    category: 'Offences Against Public Health',
    tags: ['rash driving', 'negligent driving', 'public way', 'endangering life']
  },

  // ===== CHAPTER XV: OFFENCES RELATING TO RELIGION (295-298) =====
  {
    id: 'ipc-295',
    number: '295',
    act: 'IPC',
    title: 'Injuring or defiling place of worship with intent to insult the religion of any class',
    description: 'Whoever destroys, damages or defiles any place of worship, or any object held sacred by any class of persons with the intention of thereby insulting the religion of any class of persons or with the knowledge that any class of persons is likely to consider such destruction, damage or defilement as an insult to their religion, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Relating to Religion',
    tags: ['place of worship', 'defilement', 'religion', 'insult', 'sacred object']
  },
  {
    id: 'ipc-295A',
    number: '295A',
    act: 'IPC',
    title: 'Deliberate and malicious acts intended to outrage religious feelings',
    description: 'Whoever, with deliberate and malicious intention of outraging the religious feelings of any class of citizens of India, by words, either spoken or written, or by signs or by visible representations or otherwise, insults or attempts to insult the religion or the religious beliefs of that class, shall be punished.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Relating to Religion',
    tags: ['religious feelings', 'outrage', 'deliberate insult', 'blasphemy']
  },

  // ===== CHAPTER XVI: OFFENCES AFFECTING HUMAN BODY =====
  // == Of Offences Affecting Life (299-311) ==
  {
    id: 'ipc-299',
    number: '299',
    act: 'IPC',
    title: 'Culpable homicide',
    description: 'Whoever causes death by doing an act with the intention of causing death, or with the intention of causing such bodily injury as is likely to cause death, or with the knowledge that he is likely by such act to cause death, commits the offence of culpable homicide. Culpable homicide is not murder if it is committed under certain exceptions like grave and sudden provocation, right of private defence, or by a public servant acting in good faith.',
    punishment: 'See Section 304 for punishment',
    category: 'Offences Against Body',
    tags: ['culpable homicide', 'death', 'intention', 'bodily injury']
  },
  {
    id: 'ipc-300',
    number: '300',
    act: 'IPC',
    title: 'Murder',
    description: 'Culpable homicide is murder: if the act by which the death is caused is done with the intention of causing death; or if it is done with the intention of causing such bodily injury as the offender knows to be likely to cause the death of the person to whom the harm is caused; or if it is done with the intention of causing bodily injury to any person and the bodily injury intended to be inflicted is sufficient in the ordinary course of nature to cause death; or if the person committing the act knows that it is so imminently dangerous that it must, in all probability, cause death or such bodily injury as is likely to cause death.',
    punishment: 'Death, or imprisonment for life, and fine (Section 302)',
    category: 'Offences Against Body',
    tags: ['murder', 'homicide', 'death', 'intention to kill', 'capital punishment']
  },
  {
    id: 'ipc-302',
    number: '302',
    act: 'IPC',
    title: 'Punishment for murder',
    description: 'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life, and fine',
    category: 'Offences Against Body',
    tags: ['murder', 'punishment', 'death penalty', 'life imprisonment']
  },
  {
    id: 'ipc-303',
    number: '303',
    act: 'IPC',
    title: 'Punishment for murder by life-convict',
    description: 'Whoever, being under sentence of imprisonment for life, commits murder, shall be punished with death. [Note: This section was struck down by the Supreme Court in Mithu v. State of Punjab (1983) as unconstitutional].',
    punishment: 'Death (struck down as unconstitutional)',
    category: 'Offences Against Body',
    tags: ['murder', 'life convict', 'death penalty', 'unconstitutional']
  },
  {
    id: 'ipc-304',
    number: '304',
    act: 'IPC',
    title: 'Punishment for culpable homicide not amounting to murder',
    description: 'Whoever commits culpable homicide not amounting to murder shall be punished — Part I: if the act is done with the intention of causing death, or of causing such bodily injury as is likely to cause death; Part II: if the act is done with the knowledge that it is likely to cause death but without any intention to cause death or bodily injury as is likely to cause death.',
    punishment: 'Part I: Imprisonment for life, or imprisonment up to 10 years, and fine; Part II: Imprisonment up to 10 years, or fine, or both',
    category: 'Offences Against Body',
    tags: ['culpable homicide', 'not murder', 'punishment', 'intention', 'knowledge']
  },
  {
    id: 'ipc-304A',
    number: '304A',
    act: 'IPC',
    title: 'Causing death by negligence',
    description: 'Whoever causes the death of any person by doing any rash or negligent act not amounting to culpable homicide, shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Body',
    tags: ['death by negligence', 'rash act', 'negligent act', 'accidental death']
  },
  {
    id: 'ipc-304B',
    number: '304B',
    act: 'IPC',
    title: 'Dowry death',
    description: 'Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of her marriage and it is shown that soon before her death she was subjected to cruelty or harassment by her husband or any relative of her husband for, or in connection with, any demand for dowry, such death shall be called "dowry death", and such husband or relative shall be deemed to have caused her death.',
    punishment: 'Imprisonment for not less than 7 years but which may extend to imprisonment for life',
    category: 'Offences Against Women',
    tags: ['dowry death', 'dowry', 'cruelty', 'harassment', 'seven years', 'marriage']
  },
  {
    id: 'ipc-306',
    number: '306',
    act: 'IPC',
    title: 'Abetment of suicide',
    description: 'If any person commits suicide, whoever abets the commission of such suicide, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['abetment', 'suicide', 'instigate', 'abet suicide']
  },
  {
    id: 'ipc-307',
    number: '307',
    act: 'IPC',
    title: 'Attempt to murder',
    description: 'Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine; and if hurt is caused to any person by such act, the offender shall be liable either to imprisonment for life, or to such punishment as is hereinbefore mentioned.',
    punishment: 'Imprisonment up to 10 years, and fine; if hurt is caused — imprisonment for life or imprisonment up to 10 years and fine',
    category: 'Offences Against Body',
    tags: ['attempt to murder', 'attempt', 'intention to kill', 'hurt']
  },
  {
    id: 'ipc-309',
    number: '309',
    act: 'IPC',
    title: 'Attempt to commit suicide',
    description: 'Whoever attempts to commit suicide and does any act towards the commission of such offence, shall be punished with simple imprisonment for a term which may extend to one year or with fine, or with both. [Note: Section 115 of the Mental Healthcare Act, 2017 effectively decriminalized attempt to suicide presuming it as a result of severe stress.]',
    punishment: 'Simple imprisonment up to 1 year, or fine, or both (effectively decriminalized by Mental Healthcare Act, 2017)',
    category: 'Offences Against Body',
    tags: ['attempt suicide', 'self harm', 'decriminalized', 'mental health']
  },

  // == Of Hurt (319-338) ==
  {
    id: 'ipc-319',
    number: '319',
    act: 'IPC',
    title: 'Hurt',
    description: 'Whoever causes bodily pain, disease or infirmity to any person is said to cause hurt.',
    punishment: 'N/A (Definitional — see Section 323 for punishment)',
    category: 'Offences Against Body',
    tags: ['hurt', 'bodily pain', 'disease', 'infirmity']
  },
  {
    id: 'ipc-320',
    number: '320',
    act: 'IPC',
    title: 'Grievous hurt',
    description: 'The following kinds of hurt only are designated as "grievous": Emasculation; Permanent privation of the sight of either eye; Permanent privation of the hearing of either ear; Privation of any member or joint; Destruction or permanent impairing of the powers of any member or joint; Permanent disfiguration of the head or face; Fracture or dislocation of a bone or tooth; Any hurt which endangers life or which causes the sufferer to be during the space of twenty days in severe bodily pain, or unable to follow his ordinary pursuits.',
    punishment: 'N/A (Definitional — see Section 325 for punishment)',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'emasculation', 'blindness', 'fracture', 'disfiguration']
  },
  {
    id: 'ipc-323',
    number: '323',
    act: 'IPC',
    title: 'Punishment for voluntarily causing hurt',
    description: 'Whoever, except in the case provided for by section 334, voluntarily causes hurt, shall be punished with imprisonment of either description for a term which may extend to one year, or with fine which may extend to one thousand rupees, or with both.',
    punishment: 'Imprisonment up to 1 year, or fine up to ₹1000, or both',
    category: 'Offences Against Body',
    tags: ['hurt', 'voluntary', 'punishment', 'bodily pain']
  },
  {
    id: 'ipc-324',
    number: '324',
    act: 'IPC',
    title: 'Voluntarily causing hurt by dangerous weapons or means',
    description: 'Whoever, except in the case provided for by section 334, voluntarily causes hurt by means of any instrument for shooting, stabbing or cutting, or any instrument which, used as a weapon of offence, is likely to cause death, or by means of fire or any heated substance, or by means of any poison or any corrosive substance, or by means of any explosive substance, or by means of any substance which it is deleterious to the human body to inhale, to swallow, or to receive into the blood, or by means of any animal, shall be punished.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Body',
    tags: ['hurt', 'dangerous weapon', 'stabbing', 'fire', 'poison', 'acid']
  },
  {
    id: 'ipc-325',
    number: '325',
    act: 'IPC',
    title: 'Punishment for voluntarily causing grievous hurt',
    description: 'Whoever, except in the case provided for by section 335, voluntarily causes grievous hurt, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'voluntary', 'punishment']
  },
  {
    id: 'ipc-326',
    number: '326',
    act: 'IPC',
    title: 'Voluntarily causing grievous hurt by dangerous weapons or means',
    description: 'Whoever, except in the case provided for by section 335, voluntarily causes grievous hurt by means of any instrument for shooting, stabbing or cutting, or any instrument which, used as a weapon of offence, is likely to cause death, or by means of fire or any heated substance, or by means of any poison or any corrosive substance, or by means of any explosive substance, or by means of any substance which it is deleterious to the human body to inhale, to swallow, or to receive into the blood, or by means of any animal, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'dangerous weapon', 'stabbing', 'acid', 'fire']
  },
  {
    id: 'ipc-326A',
    number: '326A',
    act: 'IPC',
    title: 'Voluntarily causing grievous hurt by use of acid, etc.',
    description: 'Whoever causes permanent or partial damage or deformity to, or burns or maims or disfigures or disables, any part or parts of the body of a person or causes grievous hurt by throwing acid on or by administering acid to that person, or by using any other means with the intention of causing or with the knowledge that he is likely to cause such injury or hurt, shall be punished.',
    punishment: 'Imprisonment for not less than 10 years but which may extend to imprisonment for life, and fine (to be paid to victim)',
    category: 'Offences Against Body',
    tags: ['acid attack', 'grievous hurt', 'disfigurement', 'burns', 'disability']
  },
  {
    id: 'ipc-326B',
    number: '326B',
    act: 'IPC',
    title: 'Voluntarily throwing or attempting to throw acid',
    description: 'Whoever throws or attempts to throw acid on any person or attempts to administer acid to any person, or attempts to use any other means, with the intention of causing permanent or partial damage or deformity or burns or maiming or disfigurement or disability or grievous hurt to that person, shall be punished.',
    punishment: 'Imprisonment for not less than 5 years but which may extend to 7 years, and fine',
    category: 'Offences Against Body',
    tags: ['acid attack', 'attempt', 'throwing acid', 'disfigurement']
  },

  // == Of Wrongful Restraint and Wrongful Confinement (339-348) ==
  {
    id: 'ipc-339',
    number: '339',
    act: 'IPC',
    title: 'Wrongful restraint',
    description: 'Whoever voluntarily obstructs any person so as to prevent that person from proceeding in any direction in which that person has a right to proceed, is said wrongfully to restrain that person.',
    punishment: 'Simple imprisonment up to 1 month, or fine up to ₹500, or both (Section 341)',
    category: 'Offences Against Body',
    tags: ['wrongful restraint', 'obstruction', 'right to proceed']
  },
  {
    id: 'ipc-340',
    number: '340',
    act: 'IPC',
    title: 'Wrongful confinement',
    description: 'Whoever wrongfully restrains any person in such a manner as to prevent that person from proceeding beyond certain circumscribing limits, is said "wrongfully to confine" that person.',
    punishment: 'Imprisonment up to 1 year, or fine up to ₹1000, or both (Section 342)',
    category: 'Offences Against Body',
    tags: ['wrongful confinement', 'restraint', 'circumscribing limits']
  },

  // == Of Criminal Force and Assault (349-358) ==
  {
    id: 'ipc-351',
    number: '351',
    act: 'IPC',
    title: 'Assault',
    description: 'Whoever makes any gesture, or any preparation intending or knowing it to be likely that such gesture or preparation will cause any person present to apprehend that he who makes that gesture or preparation is about to use criminal force to that person, is said to commit an assault.',
    punishment: 'Imprisonment up to 3 months, or fine up to ₹500, or both (Section 352)',
    category: 'Offences Against Body',
    tags: ['assault', 'criminal force', 'gesture', 'apprehension']
  },
  {
    id: 'ipc-354',
    number: '354',
    act: 'IPC',
    title: 'Assault or criminal force to woman with intent to outrage her modesty',
    description: 'Whoever assaults or uses criminal force to any woman, intending to outrage or knowing it to be likely that he will thereby outrage her modesty, shall be punished with imprisonment of either description for a term which shall not be less than one year but which may extend to five years, and shall also be liable to fine.',
    punishment: 'Imprisonment for not less than 1 year but which may extend to 5 years, and fine',
    category: 'Offences Against Women',
    tags: ['assault', 'outraging modesty', 'woman', 'criminal force', 'molestation']
  },
  {
    id: 'ipc-354A',
    number: '354A',
    act: 'IPC',
    title: 'Sexual harassment and punishment for sexual harassment',
    description: 'A man committing any of the following acts: physical contact and advances involving unwelcome and explicit sexual overtures; a demand or request for sexual favours; showing pornography against the will of a woman; making sexually coloured remarks, shall be guilty of the offence of sexual harassment.',
    punishment: 'For physical contact/advances/demand — imprisonment up to 3 years, or fine, or both; For sexually coloured remarks — imprisonment up to 1 year, or fine, or both',
    category: 'Offences Against Women',
    tags: ['sexual harassment', 'unwelcome advances', 'pornography', 'sexually coloured remarks']
  },
  {
    id: 'ipc-354D',
    number: '354D',
    act: 'IPC',
    title: 'Stalking',
    description: 'Any man who follows a woman and contacts, or attempts to contact such woman to foster personal interaction repeatedly despite a clear indication of disinterest by such woman; or monitors the use by a woman of the internet, email or any other form of electronic communication, commits the offence of stalking.',
    punishment: 'First conviction — imprisonment up to 3 years, and fine; Second or subsequent conviction — imprisonment up to 5 years, and fine',
    category: 'Offences Against Women',
    tags: ['stalking', 'following', 'monitoring', 'electronic communication', 'harassment']
  },

  // == Of Kidnapping and Abduction (359-374) ==
  {
    id: 'ipc-359',
    number: '359',
    act: 'IPC',
    title: 'Kidnapping',
    description: 'Kidnapping is of two kinds: kidnapping from India, and kidnapping from lawful guardianship.',
    punishment: 'N/A (Definitional — see Section 363 for punishment)',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping', 'lawful guardianship', 'from india']
  },
  {
    id: 'ipc-362',
    number: '362',
    act: 'IPC',
    title: 'Abduction',
    description: 'Whoever by force compels, or by any deceitful means induces, any person to go from any place, is said to abduct that person.',
    punishment: 'N/A (Definitional)',
    category: 'Kidnapping & Abduction',
    tags: ['abduction', 'force', 'deceit', 'inducement']
  },
  {
    id: 'ipc-363',
    number: '363',
    act: 'IPC',
    title: 'Punishment for kidnapping',
    description: 'Whoever kidnaps any person from India or from lawful guardianship, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping', 'punishment', 'lawful guardianship']
  },
  {
    id: 'ipc-364',
    number: '364',
    act: 'IPC',
    title: 'Kidnapping or abducting in order to murder',
    description: 'Whoever kidnaps or abducts any person in order that such person may be murdered or may be so disposed of as to be put in danger of being murdered, shall be punished with imprisonment for life or rigorous imprisonment for a term which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment for life, or rigorous imprisonment up to 10 years, and fine',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping', 'abduction', 'murder', 'danger of being murdered']
  },
  {
    id: 'ipc-364A',
    number: '364A',
    act: 'IPC',
    title: 'Kidnapping for ransom, etc.',
    description: 'Whoever kidnaps or abducts any person or keeps a person in detention after such kidnapping or abduction, and threatens to cause death or hurt to such person, or by his conduct gives rise to a reasonable apprehension that such person may be put to death or hurt, or causes hurt or death to such person in order to compel the Government or any foreign State or international inter-governmental organisation or any other person to do or abstain from doing any act or to pay a ransom, shall be punished.',
    punishment: 'Death, or imprisonment for life, and fine',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping for ransom', 'ransom', 'death', 'detention', 'threat']
  },
  {
    id: 'ipc-366',
    number: '366',
    act: 'IPC',
    title: 'Kidnapping, abducting or inducing woman to compel her marriage, etc.',
    description: 'Whoever kidnaps or abducts any woman with intent that she may be compelled, or knowing it to be likely that she will be compelled, to marry any person against her will, or in order that she may be forced or seduced to illicit intercourse, or knowing it to be likely that she will be forced or seduced to illicit intercourse, shall be punished.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Women',
    tags: ['kidnapping', 'woman', 'forced marriage', 'illicit intercourse', 'abduction']
  },
  {
    id: 'ipc-366A',
    number: '366A',
    act: 'IPC',
    title: 'Procuration of minor girl',
    description: 'Whoever, by any means whatsoever, induces any minor girl under the age of eighteen years to go from any place or to do any act with intent that such girl may be, or knowing that it is likely that she will be, forced or seduced to illicit intercourse with another person shall be punishable.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Women',
    tags: ['procuration', 'minor girl', 'illicit intercourse', 'inducement']
  },

  // == Of Rape (375-376E) ==
  {
    id: 'ipc-375',
    number: '375',
    act: 'IPC',
    title: 'Rape',
    description: 'A man is said to commit "rape" if he penetrates his penis, to any extent, into the vagina, mouth, urethra or anus of a woman or makes her to do so with him or any other person; or inserts, to any extent, any object or a part of the body, not being the penis, into the vagina, the urethra or anus of a woman or makes her to do so with him or any other person; or manipulates any part of the body of a woman so as to cause penetration into the vagina, urethra, anus or any part of body of such woman or makes her to do so with him or any other person; or applies his mouth to the vagina, anus, urethra of a woman or makes her to do so with him or any other person — under any of the seven described circumstances including against her will, without her consent, by coercion, or when she is below 18 years of age.',
    punishment: 'See Section 376 for punishment',
    category: 'Sexual Offences',
    tags: ['rape', 'sexual assault', 'consent', 'penetration', 'minor']
  },
  {
    id: 'ipc-376',
    number: '376',
    act: 'IPC',
    title: 'Punishment for rape',
    description: 'Whoever commits rape shall be punished with rigorous imprisonment for a term which shall not be less than ten years, but which may extend to imprisonment for life, and shall also be liable to fine. Enhanced punishment applies for rape by police officers, public servants, members of armed forces, management or staff of jail/remand home/hospital, and relative/guardian/teacher/person in position of trust or authority.',
    punishment: 'Rigorous imprisonment for not less than 10 years, extendable to life imprisonment, and fine',
    category: 'Sexual Offences',
    tags: ['rape', 'punishment', 'life imprisonment', 'sexual assault']
  },
  {
    id: 'ipc-376A',
    number: '376A',
    act: 'IPC',
    title: 'Punishment for causing death or resulting in persistent vegetative state of victim',
    description: 'Whoever, commits an offence punishable under sub-section (1) or sub-section (2) of section 376 and in the course of such commission inflicts an injury which causes the death of the woman or causes the woman to be in a persistent vegetative state, shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person\'s natural life, or with death.',
    punishment: 'Rigorous imprisonment for not less than 20 years extendable to life imprisonment (remainder of natural life), or death',
    category: 'Sexual Offences',
    tags: ['rape', 'death', 'vegetative state', 'death penalty']
  },

  // == Of Robbery and Dacoity (390-402) ==
  {
    id: 'ipc-378',
    number: '378',
    act: 'IPC',
    title: 'Theft',
    description: 'Whoever, intending to take dishonestly any moveable property out of the possession of any person without that person\'s consent, moves that property in order to such taking, is said to commit theft.',
    punishment: 'Imprisonment up to 3 years, or fine, or both (Section 379)',
    category: 'Offences Against Property',
    tags: ['theft', 'moveable property', 'dishonest intention', 'without consent']
  },
  {
    id: 'ipc-379',
    number: '379',
    act: 'IPC',
    title: 'Punishment for theft',
    description: 'Whoever commits theft shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Property',
    tags: ['theft', 'punishment']
  },
  {
    id: 'ipc-380',
    number: '380',
    act: 'IPC',
    title: 'Theft in dwelling house, etc.',
    description: 'Whoever commits theft in any building, tent or vessel, which building, tent or vessel is used as a human dwelling, or used for the custody of property, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Offences Against Property',
    tags: ['theft', 'dwelling house', 'building', 'vessel']
  },
  {
    id: 'ipc-383',
    number: '383',
    act: 'IPC',
    title: 'Extortion',
    description: 'Whoever intentionally puts any person in fear of any injury to that person, or to any other, and thereby dishonestly induces the person so put in fear to deliver to any person any property or valuable security, or anything signed or sealed which may be converted into a valuable security, commits "extortion".',
    punishment: 'Imprisonment up to 3 years, or fine, or both (Section 384)',
    category: 'Offences Against Property',
    tags: ['extortion', 'fear', 'injury', 'property', 'inducement']
  },
  {
    id: 'ipc-384',
    number: '384',
    act: 'IPC',
    title: 'Punishment for extortion',
    description: 'Whoever commits extortion shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Property',
    tags: ['extortion', 'punishment']
  },
  {
    id: 'ipc-390',
    number: '390',
    act: 'IPC',
    title: 'Robbery',
    description: 'In all robbery there is either theft or extortion. When theft is robbery: Theft is "robbery" if, in order to commit the theft, or in committing the theft, or in carrying away or attempting to carry away property obtained by the theft, the offender, for that end, voluntarily causes or attempts to cause to any person death or hurt or wrongful restraint, or fear of instant death or of instant hurt, or of instant wrongful restraint. When extortion is robbery: Extortion is "robbery" if the offender, at the time of committing the extortion, is in the presence of the person put in fear, and commits the extortion by putting that person in fear of instant death, of instant hurt, or of instant wrongful restraint.',
    punishment: 'Rigorous imprisonment up to 10 years, and fine; if on highway — rigorous imprisonment up to 14 years (Sections 392-394)',
    category: 'Offences Against Property',
    tags: ['robbery', 'theft', 'extortion', 'force', 'fear']
  },
  {
    id: 'ipc-392',
    number: '392',
    act: 'IPC',
    title: 'Punishment for robbery',
    description: 'Whoever commits robbery shall be punished with rigorous imprisonment for a term which may extend to ten years, and shall also be liable to fine; and, if the robbery be committed on the highway between sunset and sunrise, the imprisonment may be of either description, and may extend to fourteen years.',
    punishment: 'Rigorous imprisonment up to 10 years, and fine; on highway between sunset and sunrise — imprisonment up to 14 years',
    category: 'Offences Against Property',
    tags: ['robbery', 'punishment', 'highway robbery']
  },
  {
    id: 'ipc-395',
    number: '395',
    act: 'IPC',
    title: 'Punishment for dacoity',
    description: 'Whoever commits dacoity shall be punished with imprisonment for life, or with rigorous imprisonment for a term which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment for life, or rigorous imprisonment up to 10 years, and fine',
    category: 'Offences Against Property',
    tags: ['dacoity', 'gang robbery', 'punishment']
  },
  {
    id: 'ipc-396',
    number: '396',
    act: 'IPC',
    title: 'Dacoity with murder',
    description: 'If any one of five or more persons, who are conjointly committing dacoity, commits murder in so committing dacoity, every one of those persons shall be punished with death, or imprisonment for life, or rigorous imprisonment for a term which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life, or rigorous imprisonment up to 10 years, and fine',
    category: 'Offences Against Property',
    tags: ['dacoity', 'murder', 'gang robbery', 'death penalty']
  },

  // == Of Criminal Breach of Trust (405-409) ==
  {
    id: 'ipc-405',
    number: '405',
    act: 'IPC',
    title: 'Criminal breach of trust',
    description: 'Whoever, being in any manner entrusted with property, or with any dominion over property, dishonestly misappropriates or converts to his own use that property, or dishonestly uses or disposes of that property in violation of any direction of law prescribing the mode in which such trust is to be discharged, or of any legal contract, express or implied, which he has made touching the discharge of such trust, or wilfully suffers any other person so to do, commits "criminal breach of trust".',
    punishment: 'Imprisonment up to 3 years, or fine, or both (Section 406)',
    category: 'Criminal Breach of Trust',
    tags: ['breach of trust', 'misappropriation', 'entrusted property', 'dishonest']
  },
  {
    id: 'ipc-406',
    number: '406',
    act: 'IPC',
    title: 'Punishment for criminal breach of trust',
    description: 'Whoever commits criminal breach of trust shall be punished with imprisonment of either description for a term which may extend to three years, or with fine, or with both.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Criminal Breach of Trust',
    tags: ['breach of trust', 'punishment']
  },
  {
    id: 'ipc-408',
    number: '408',
    act: 'IPC',
    title: 'Criminal breach of trust by clerk or servant',
    description: 'Whoever, being a clerk or servant or employed as a clerk or servant, and being in any manner entrusted in such capacity with property, or with any dominion over property, commits criminal breach of trust in respect of that property, shall be punished.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Criminal Breach of Trust',
    tags: ['breach of trust', 'clerk', 'servant', 'employee']
  },
  {
    id: 'ipc-409',
    number: '409',
    act: 'IPC',
    title: 'Criminal breach of trust by public servant, or by banker, merchant or agent',
    description: 'Whoever, being in any manner entrusted with property, or with any dominion over property in his capacity of a public servant or in the way of his business as a banker, merchant, factor, broker, attorney or agent, commits criminal breach of trust in respect of that property, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Criminal Breach of Trust',
    tags: ['breach of trust', 'public servant', 'banker', 'merchant', 'agent']
  },

  // == Of Cheating (415-420) ==
  {
    id: 'ipc-415',
    number: '415',
    act: 'IPC',
    title: 'Cheating',
    description: 'Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property to any person, or to consent that any person shall retain any property, or intentionally induces the person so deceived to do or omit to do anything which he would not do or omit if he were not so deceived, and which act or omission causes or is likely to cause damage or harm to that person in body, mind, reputation or property, is said to "cheat".',
    punishment: 'Imprisonment up to 1 year, or fine, or both (Section 417); see Section 420 for cheating by inducement to deliver property',
    category: 'Fraud & Cheating',
    tags: ['cheating', 'deception', 'fraud', 'inducement', 'property']
  },
  {
    id: 'ipc-417',
    number: '417',
    act: 'IPC',
    title: 'Punishment for cheating',
    description: 'Whoever cheats shall be punished with imprisonment of either description for a term which may extend to one year, or with fine, or with both.',
    punishment: 'Imprisonment up to 1 year, or fine, or both',
    category: 'Fraud & Cheating',
    tags: ['cheating', 'punishment']
  },
  {
    id: 'ipc-420',
    number: '420',
    act: 'IPC',
    title: 'Cheating and dishonestly inducing delivery of property',
    description: 'Whoever cheats and thereby dishonestly induces the person deceived to deliver any property to any person, or to make, alter or destroy the whole or any part of a valuable security, or anything which is signed or sealed, and which is capable of being converted into a valuable security, shall be punished.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Fraud & Cheating',
    tags: ['cheating', 'dishonest inducement', 'delivery of property', '420', 'fraud']
  },

  // == Of Mischief (425-440) ==
  {
    id: 'ipc-425',
    number: '425',
    act: 'IPC',
    title: 'Mischief',
    description: 'Whoever with intent to cause, or knowing that he is likely to cause, wrongful loss or damage to the public or to any person, causes the destruction of any property, or any such change in any property or in the situation thereof as destroys or diminishes its value or utility, or affects it injuriously, commits "mischief".',
    punishment: 'Imprisonment up to 3 months, or fine, or both (Section 426)',
    category: 'Offences Against Property',
    tags: ['mischief', 'destruction', 'property', 'damage', 'wrongful loss']
  },

  // == Of Criminal Trespass (441-462) ==
  {
    id: 'ipc-441',
    number: '441',
    act: 'IPC',
    title: 'Criminal trespass',
    description: 'Whoever enters into or upon property in the possession of another with intent to commit an offence or to intimidate, insult or annoy any person in possession of such property, or having lawfully entered into or upon such property, unlawfully remains there with intent thereby to intimidate, insult or annoy any such person, or with intent to commit an offence, is said to commit "criminal trespass".',
    punishment: 'Imprisonment up to 3 months, or fine up to ₹500, or both (Section 447)',
    category: 'Offences Against Property',
    tags: ['criminal trespass', 'property', 'possession', 'intimidation']
  },
  {
    id: 'ipc-447',
    number: '447',
    act: 'IPC',
    title: 'Punishment for criminal trespass',
    description: 'Whoever commits criminal trespass shall be punished with imprisonment of either description for a term which may extend to three months, or with fine which may extend to five hundred rupees, or with both.',
    punishment: 'Imprisonment up to 3 months, or fine up to ₹500, or both',
    category: 'Offences Against Property',
    tags: ['criminal trespass', 'punishment']
  },
  {
    id: 'ipc-448',
    number: '448',
    act: 'IPC',
    title: 'Punishment for house-trespass',
    description: 'Whoever commits house-trespass shall be punished with imprisonment of either description for a term which may extend to one year, or with fine which may extend to one thousand rupees, or with both.',
    punishment: 'Imprisonment up to 1 year, or fine up to ₹1000, or both',
    category: 'Offences Against Property',
    tags: ['house trespass', 'punishment']
  },

  // == Of Forgery (463-489E) ==
  {
    id: 'ipc-463',
    number: '463',
    act: 'IPC',
    title: 'Forgery',
    description: 'Whoever makes any false documents or false electronic record or part of a document or electronic record, with intent to cause damage or injury, to the public or to any person, or to support any claim or title, or to cause any person to part with property, or to enter into any express or implied contract, or with intent to commit fraud or that fraud may be committed, commits forgery.',
    punishment: 'Imprisonment up to 2 years, or fine, or both (Section 465)',
    category: 'Forgery',
    tags: ['forgery', 'false document', 'electronic record', 'fraud']
  },
  {
    id: 'ipc-465',
    number: '465',
    act: 'IPC',
    title: 'Punishment for forgery',
    description: 'Whoever commits forgery shall be punished with imprisonment of either description for a term which may extend to two years, or with fine, or with both.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Forgery',
    tags: ['forgery', 'punishment']
  },
  {
    id: 'ipc-467',
    number: '467',
    act: 'IPC',
    title: 'Forgery of valuable security, will, etc.',
    description: 'Whoever forges a document which purports to be a valuable security or a will, or an authority to adopt a son, or which purports to give authority to any person to make or transfer any valuable security, or to receive the principal, interest or dividends thereon, or to receive or deliver any money, movable property, or valuable security, or any document purporting to be an acquittance or receipt acknowledging the payment of money, or an acquittance or receipt for the delivery of any movable property or valuable security, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Forgery',
    tags: ['forgery', 'valuable security', 'will', 'authority']
  },
  {
    id: 'ipc-468',
    number: '468',
    act: 'IPC',
    title: 'Forgery for purpose of cheating',
    description: 'Whoever commits forgery, intending that the document or electronic record forged shall be used for the purpose of cheating, shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Forgery',
    tags: ['forgery', 'cheating', 'document', 'electronic record']
  },
  {
    id: 'ipc-471',
    number: '471',
    act: 'IPC',
    title: 'Using as genuine a forged document or electronic record',
    description: 'Whoever fraudulently or dishonestly uses as genuine any document or electronic record which he knows or has reason to believe to be a forged document or forged electronic record, shall be punished in the same manner as if he had forged such document or electronic record.',
    punishment: 'Same as forgery of the respective type of document',
    category: 'Forgery',
    tags: ['using forged document', 'genuine', 'fraud', 'dishonest']
  },

  // == Of Marriage Offences (493-498A) ==
  {
    id: 'ipc-494',
    number: '494',
    act: 'IPC',
    title: 'Marrying again during lifetime of husband or wife',
    description: 'Whoever, having a husband or wife living, marries in any case in which such marriage is void by reason of its taking place during the life of such husband or wife, shall be punished.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Marriage Offences',
    tags: ['bigamy', 'second marriage', 'husband', 'wife']
  },
  {
    id: 'ipc-498A',
    number: '498A',
    act: 'IPC',
    title: 'Husband or relative of husband of a woman subjecting her to cruelty',
    description: 'Whoever, being the husband or the relative of the husband of a woman, subjects such woman to cruelty shall be punished. "Cruelty" means: (a) any wilful conduct which is of such a nature as is likely to drive the woman to commit suicide or to cause grave injury or danger to life, limb or health (whether mental or physical) of the woman; or (b) harassment of the woman where such harassment is with a view to coercing her or any person related to her to meet any unlawful demand for any property or valuable security or is on account of failure by her or any person related to her to meet such demand.',
    punishment: 'Imprisonment up to 3 years, and fine',
    category: 'Offences Against Women',
    tags: ['cruelty', 'husband', 'wife', 'dowry harassment', 'domestic violence', '498A']
  },

  // == Of Defamation (499-502) ==
  {
    id: 'ipc-499',
    number: '499',
    act: 'IPC',
    title: 'Defamation',
    description: 'Whoever, by words either spoken or intended to be read, or by signs or by visible representations, makes or publishes any imputation concerning any person intending to harm, or knowing or having reason to believe that such imputation will harm, the reputation of such person, is said, except in the cases hereinafter excepted, to defame that person. Ten exceptions are provided including imputation of truth for public good, good faith opinion on public conduct, and fair comment on public questions.',
    punishment: 'Simple imprisonment up to 2 years, or fine, or both (Section 500)',
    category: 'Defamation & Criminal Intimidation',
    tags: ['defamation', 'reputation', 'imputation', 'spoken words', 'publication']
  },
  {
    id: 'ipc-500',
    number: '500',
    act: 'IPC',
    title: 'Punishment for defamation',
    description: 'Whoever defames another shall be punished with simple imprisonment for a term which may extend to two years, or with fine, or with both.',
    punishment: 'Simple imprisonment up to 2 years, or fine, or both',
    category: 'Defamation & Criminal Intimidation',
    tags: ['defamation', 'punishment']
  },

  // == Of Criminal Intimidation (503-510) ==
  {
    id: 'ipc-503',
    number: '503',
    act: 'IPC',
    title: 'Criminal intimidation',
    description: 'Whoever threatens another with any injury to his person, reputation or property, or to the person or reputation of any one in whom that person is interested, with intent to cause alarm to that person, or to cause that person to do any act which he is not legally bound to do, or to omit to do any act which that person is legally entitled to do, as the means of avoiding the execution of such threat, commits criminal intimidation.',
    punishment: 'Imprisonment up to 2 years, or fine, or both (Section 506)',
    category: 'Defamation & Criminal Intimidation',
    tags: ['criminal intimidation', 'threat', 'alarm', 'injury', 'person', 'property']
  },
  {
    id: 'ipc-506',
    number: '506',
    act: 'IPC',
    title: 'Punishment for criminal intimidation',
    description: 'Whoever commits the offence of criminal intimidation shall be punished. If threat be to cause death or grievous hurt, or to cause destruction of property by fire, or to cause an offence punishable with death or imprisonment for life, or with imprisonment for a term which may extend to seven years, the punishment is more severe.',
    punishment: 'Imprisonment up to 2 years, or fine, or both; if threat of death/grievous hurt — imprisonment up to 7 years, or fine, or both',
    category: 'Defamation & Criminal Intimidation',
    tags: ['criminal intimidation', 'punishment', 'threat to kill']
  },
  {
    id: 'ipc-509',
    number: '509',
    act: 'IPC',
    title: 'Word, gesture or act intended to insult the modesty of a woman',
    description: 'Whoever, intending to insult the modesty of any woman, utters any word, makes any sound or gesture, or exhibits any object, intending that such word or sound shall be heard, or that such gesture or object shall be seen, by such woman, or intrudes upon the privacy of such woman, shall be punished.',
    punishment: 'Simple imprisonment up to 3 years, and fine',
    category: 'Offences Against Women',
    tags: ['modesty of woman', 'insult', 'gesture', 'privacy', 'intrusion']
  },

  // == Of Attempts (511) ==
  {
    id: 'ipc-511',
    number: '511',
    act: 'IPC',
    title: 'Attempt to commit offences punishable with imprisonment for life or other imprisonment',
    description: 'Whoever attempts to commit an offence punishable by this Code with imprisonment for life or imprisonment, or to cause such an offence to be committed, and in such attempt does any act towards the commission of the offence, shall, where no express provision is made by this Code for the punishment of such attempt, be punished with imprisonment of any description provided for the offence, for a term which may extend to one-half of the imprisonment for life or one-half of the longest term of imprisonment provided for that offence, or with such fine as is provided for the offence, or with both.',
    punishment: 'Up to one-half of the longest term of imprisonment provided for the offence, or fine, or both',
    category: 'Attempt to Commit Offences',
    tags: ['attempt', 'offence', 'punishment', 'one-half', 'general provision']
  }
];

// ===== BHARATIYA NYAYA SANHITA (BNS) 2023 =====
export const bnsSections = [
  // ===== CHAPTER I: PRELIMINARY =====
  {
    id: 'bns-1',
    number: '1',
    act: 'BNS',
    title: 'Short title, commencement and application',
    description: 'This Sanhita may be called the Bharatiya Nyaya Sanhita, 2023. It shall come into force on 1st July 2024. It shall apply to every person who is liable by virtue of any provision of law for the time being in force in India.',
    punishment: 'N/A (Preliminary)',
    category: 'General Explanations',
    tags: ['title', 'commencement', 'application', 'BNS 2023']
  },
  {
    id: 'bns-2',
    number: '2',
    act: 'BNS',
    title: 'Definitions',
    description: 'Contains all key definitions used throughout the Sanhita including "act", "animal", "counterfeit", "Court", "dishonestly", "document", "fraudulently", "gender", "good faith", "Government", "harbour", "India", "injury", "illegal", "judge", "life", "man", "month", "moveable property", "number", "oath", "offence", "omission", "person", "public", "public servant", "reason to believe", "special law", "valuable security", "vessel", "voluntarily", "woman", "wrongful gain", "wrongful loss", "act done in good faith", "organised crime", "petty organised crime", and "terrorist act".',
    punishment: 'N/A (Definitional)',
    category: 'General Explanations',
    tags: ['definitions', 'terms', 'interpretation']
  },

  // ===== CHAPTER II: GENERAL EXPLANATIONS =====
  {
    id: 'bns-3',
    number: '3',
    act: 'BNS',
    title: 'General explanations',
    description: 'Provides general explanations applicable throughout the Sanhita including provisions about gender (words importing masculine gender include female), number (singular includes plural and vice versa), "reason to believe", "property in possession of wife/clerk/servant", "common intention" (Section 3(5)), and other interpretive rules.',
    punishment: 'N/A (Interpretive)',
    category: 'General Explanations',
    tags: ['general explanations', 'gender', 'number', 'common intention']
  },

  // ===== CHAPTER III: PUNISHMENTS =====
  {
    id: 'bns-4',
    number: '4',
    act: 'BNS',
    title: 'Punishments',
    description: 'The punishments to which offenders are liable under the provisions of this Sanhita are: (a) Death; (b) Imprisonment for life; (c) Imprisonment — Rigorous (with hard labour) and Simple; (d) Forfeiture of property; (e) Fine; (f) Community Service. Community Service is a new punishment introduced under BNS which was not present in IPC.',
    punishment: 'N/A (Definitional)',
    category: 'General Explanations',
    tags: ['punishments', 'death', 'imprisonment', 'fine', 'community service', 'new provision'],
    newProvision: true
  },

  // ===== CHAPTER IV: GENERAL EXCEPTIONS =====
  {
    id: 'bns-14',
    number: '14',
    act: 'BNS',
    title: 'Act done by a person bound by law',
    description: 'Nothing is an offence which is done by a person who is, or who by reason of a mistake of fact and not by reason of a mistake of law in good faith believes himself to be, bound by law to do it.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['bound by law', 'mistake of fact', 'good faith', 'defence']
  },
  {
    id: 'bns-17',
    number: '17',
    act: 'BNS',
    title: 'Act done by person justified by law',
    description: 'Nothing is an offence which is done by any person who is justified by law, or who by reason of a mistake of fact and not by reason of a mistake of law in good faith, believes himself to be justified by law, in doing it.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['justified by law', 'mistake of fact', 'good faith', 'defence']
  },
  {
    id: 'bns-18',
    number: '18',
    act: 'BNS',
    title: 'Accident in doing a lawful act',
    description: 'Nothing is an offence which is done by accident or misfortune, and without any criminal intention or knowledge in the doing of a lawful act in a lawful manner by lawful means and with proper care and caution.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['accident', 'misfortune', 'lawful act', 'defence']
  },
  {
    id: 'bns-22',
    number: '22',
    act: 'BNS',
    title: 'Act of a person of unsound mind',
    description: 'Nothing is an offence which is done by a person who, at the time of doing it, by reason of unsoundness of mind, is incapable of knowing the nature of the act, or that he is doing what is either wrong or contrary to law.',
    punishment: 'N/A (Exception/Defence)',
    category: 'General Explanations',
    tags: ['unsound mind', 'insanity', 'incapacity', 'defence']
  },
  {
    id: 'bns-34',
    number: '34',
    act: 'BNS',
    title: 'Right of private defence',
    description: 'Nothing is an offence which is done in the exercise of the right of private defence. Every person has a right to defend his own body, and the body of any other person, against any offence affecting the human body, and the property of himself or of any other person, against any act which is an offence falling under the definition of theft, robbery, mischief or criminal trespass, or which is an attempt to commit theft, robbery, mischief or criminal trespass.',
    punishment: 'N/A (Right of Private Defence)',
    category: 'General Explanations',
    tags: ['private defence', 'self defence', 'right', 'body', 'property']
  },
  {
    id: 'bns-38',
    number: '38',
    act: 'BNS',
    title: 'When the right of private defence of the body extends to causing death',
    description: 'The right of private defence of the body extends to the voluntary causing of death or of any other harm to the assailant, if the offence reasonably causes apprehension of death or of grievous hurt, or is an assault with intention of committing rape, or with intention of gratifying unnatural lust, or kidnapping or abducting, or wrongfully confining a person, or acid attack.',
    punishment: 'N/A (Right of Private Defence)',
    category: 'General Explanations',
    tags: ['private defence', 'causing death', 'self defence', 'acid attack']
  },

  // ===== CHAPTER V: ABETMENT =====
  {
    id: 'bns-45',
    number: '45',
    act: 'BNS',
    title: 'Abetment of a thing',
    description: 'A person abets the doing of a thing who: First — Instigates any person to do that thing; or Secondly — Engages with one or more other person or persons in any conspiracy for the doing of that thing, if an act or illegal omission takes place in pursuance of that conspiracy, and in order to the doing of that thing; or Thirdly — Intentionally aids, by any act or illegal omission, the doing of that thing.',
    punishment: 'Same as principal offence (Section 49)',
    category: 'General Explanations',
    tags: ['abetment', 'instigation', 'conspiracy', 'aiding']
  },
  {
    id: 'bns-49',
    number: '49',
    act: 'BNS',
    title: 'Punishment of abetment if the act abetted is committed',
    description: 'Whoever abets any offence shall, if the act abetted is committed in consequence of the abetment, and no express provision is made by this Sanhita for the punishment of such abetment, be punished with the punishment provided for the offence.',
    punishment: 'Same punishment as provided for the offence abetted',
    category: 'General Explanations',
    tags: ['abetment', 'punishment', 'consequence']
  },

  // ===== CHAPTER VI: CRIMINAL CONSPIRACY =====
  {
    id: 'bns-61',
    number: '61',
    act: 'BNS',
    title: 'Criminal conspiracy',
    description: '(1) When two or more persons agree to do, or cause to be done, an illegal act, or an act which is not illegal by illegal means, such an agreement is designated a criminal conspiracy. (2) Whoever is a party to a criminal conspiracy to commit an offence punishable with death, imprisonment for life, or rigorous imprisonment for a term of two years or upwards, shall be punished in the same manner as if he had abetted such offence.',
    punishment: 'Same as abetment of the offence; for lesser offences — imprisonment up to 6 months, or fine, or both',
    category: 'General Explanations',
    tags: ['criminal conspiracy', 'agreement', 'illegal act', 'punishment']
  },

  // ===== CHAPTER VII: NEW OFFENCES - ORGANISED CRIME & TERRORISM =====
  {
    id: 'bns-62',
    number: '62',
    act: 'BNS',
    title: 'Attempt to commit offences',
    description: 'Whoever attempts to commit an offence punishable by this Sanhita with imprisonment for life or imprisonment, or to cause such an offence to be committed, and in such attempt does any act towards the commission of the offence, shall be punished with imprisonment of any description provided for the offence for a term which may extend to one-half of the imprisonment for life or one-half of the longest term of imprisonment provided for that offence, or with such fine as is provided for the offence, or with both.',
    punishment: 'Up to one-half of the longest term of imprisonment or fine or both',
    category: 'Attempt to Commit Offences',
    tags: ['attempt', 'offence', 'punishment', 'general provision']
  },
  {
    id: 'bns-63',
    number: '63',
    act: 'BNS',
    title: 'Rape',
    description: 'A man is said to commit "rape" if he penetrates his penis, to any extent, into the vagina, mouth, urethra or anus of a woman or makes her to do so with him or any other person; or inserts any object or part of body into the vagina, urethra or anus; or manipulates any part of body to cause penetration; or applies his mouth to the vagina, anus, urethra — under circumstances including against her will, without consent, with consent obtained by fear of death/hurt, by impersonation, unsoundness of mind, intoxication, or when she is below 18 years of age.',
    punishment: 'Rigorous imprisonment for not less than 10 years, extendable to life imprisonment, and fine (Section 64)',
    category: 'Sexual Offences',
    tags: ['rape', 'sexual assault', 'consent', 'penetration', 'minor']
  },
  {
    id: 'bns-64',
    number: '64',
    act: 'BNS',
    title: 'Punishment for rape',
    description: 'Whoever commits rape shall be punished with rigorous imprisonment of a term which shall not be less than ten years, but which may extend to imprisonment for life, and shall also be liable to fine. Enhanced punishment applies for rape by police officers, members of armed forces, public servants, management/staff of jail/remand home/hospital, and relative/guardian/teacher/person in position of trust.',
    punishment: 'Rigorous imprisonment for not less than 10 years, extendable to life imprisonment, and fine; custodial rape — not less than 10 years extendable to life',
    category: 'Sexual Offences',
    tags: ['rape', 'punishment', 'life imprisonment']
  },
  {
    id: 'bns-65',
    number: '65',
    act: 'BNS',
    title: 'Rape on woman under twelve years of age or under sixteen years of age',
    description: 'Whoever commits rape on a woman under twelve years of age shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life (meaning the remainder of natural life), and with fine, or with death. Whoever commits rape on a woman under sixteen years of age shall be punished with rigorous imprisonment for not less than twenty years, extendable to imprisonment for life, and fine.',
    punishment: 'Under 12 years: RI not less than 20 years extendable to life or death, and fine; Under 16 years: RI not less than 20 years extendable to life, and fine',
    category: 'Sexual Offences',
    tags: ['rape', 'minor', 'child', 'death penalty', 'POCSO']
  },
  {
    id: 'bns-66',
    number: '66',
    act: 'BNS',
    title: 'Punishment for causing death or resulting in persistent vegetative state of victim',
    description: 'Whoever commits an offence punishable under section 64 and in the course of such commission inflicts an injury which causes the death of the woman or causes the woman to be in a persistent vegetative state, shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life, which shall mean imprisonment for the remainder of that person\'s natural life, or with death.',
    punishment: 'Rigorous imprisonment for not less than 20 years, extendable to life imprisonment (remainder of natural life), or death',
    category: 'Sexual Offences',
    tags: ['rape', 'death', 'vegetative state', 'death penalty']
  },
  {
    id: 'bns-67',
    number: '67',
    act: 'BNS',
    title: 'Sexual intercourse by husband upon his wife during separation',
    description: 'Whoever has sexual intercourse with his own wife, who is living separately, whether under a decree of separation or otherwise, without her consent, shall be punished with imprisonment of either description for a term which shall not be less than two years but which may extend to seven years, and shall also be liable to fine.',
    punishment: 'Imprisonment for not less than 2 years, extendable to 7 years, and fine',
    category: 'Sexual Offences',
    tags: ['sexual intercourse', 'husband', 'wife', 'separation', 'consent']
  },
  {
    id: 'bns-68',
    number: '68',
    act: 'BNS',
    title: 'Sexual intercourse by person in authority',
    description: 'Whoever, being in a position of authority or in a fiduciary relationship, or being a public servant, or being on the management or on the staff of a jail, remand home, place of custody, women\'s or children\'s institution, or being on the management or on the staff of a hospital, takes advantage of his official position and induces or seduces any woman either in his custody or under his charge or present in the premises to have sexual intercourse with him, such sexual intercourse not amounting to the offence of rape, shall be punished.',
    punishment: 'Rigorous imprisonment for not less than 5 years, extendable to 10 years, and fine',
    category: 'Sexual Offences',
    tags: ['sexual intercourse', 'authority', 'fiduciary', 'custody']
  },
  {
    id: 'bns-69',
    number: '69',
    act: 'BNS',
    title: 'Sexual intercourse by employing deceitful means, etc.',
    description: 'Whoever, by deceitful means or by making promise to marry a woman which he does not intend to fulfil or by suppressing identity, induces any woman not being his wife to have sexual intercourse with him, shall be punished. This is a new provision in BNS not present in the old IPC.',
    punishment: 'Imprisonment up to 10 years and fine',
    category: 'Sexual Offences',
    tags: ['deceitful means', 'false promise', 'marriage', 'sexual intercourse'],
    newProvision: true
  },
  {
    id: 'bns-70',
    number: '70',
    act: 'BNS',
    title: 'Gang rape',
    description: 'Where a woman is raped by one or more persons constituting a group or acting in furtherance of a common intention, each of those persons shall be deemed to have committed the offence of rape and shall be punished with rigorous imprisonment for a term which shall not be less than twenty years, but which may extend to imprisonment for life (meaning the remainder of natural life), and with fine. The fine shall be just and reasonable to meet the medical expenses and rehabilitation of the victim.',
    punishment: 'Rigorous imprisonment for not less than 20 years, extendable to life imprisonment (remainder of natural life), and fine',
    category: 'Sexual Offences',
    tags: ['gang rape', 'group', 'common intention', 'life imprisonment']
  },
  {
    id: 'bns-71',
    number: '71',
    act: 'BNS',
    title: 'Repeat offenders',
    description: 'Whoever has been previously convicted of an offence punishable under section 64 or section 65 or section 66 or section 70 and is subsequently convicted of an offence punishable under any of the said sections shall be punished with imprisonment for life which shall mean imprisonment for the remainder of that person\'s natural life, or with death.',
    punishment: 'Imprisonment for life (remainder of natural life), or death',
    category: 'Sexual Offences',
    tags: ['repeat offender', 'rape', 'death penalty', 'life imprisonment']
  },
  {
    id: 'bns-72',
    number: '72',
    act: 'BNS',
    title: 'Disclosure of identity of victim',
    description: 'No person can disclose the identity of the victim of sexual offences mentioned under sections 63 to 71. Whoever prints or publishes the name or any matter which may make known the identity of the victim shall be punished.',
    punishment: 'Imprisonment up to 2 years and fine',
    category: 'Sexual Offences',
    tags: ['identity', 'victim', 'disclosure', 'privacy', 'publication']
  },

  // ===== OFFENCES AGAINST WOMEN =====
  {
    id: 'bns-74',
    number: '74',
    act: 'BNS',
    title: 'Assault or use of criminal force to woman with intent to outrage her modesty',
    description: 'Whoever assaults or uses criminal force to any woman, intending to outrage or knowing it to be likely that he will thereby outrage her modesty, shall be punished.',
    punishment: 'Imprisonment for not less than 1 year, extendable to 5 years, and fine',
    category: 'Offences Against Women',
    tags: ['assault', 'outraging modesty', 'woman', 'criminal force']
  },
  {
    id: 'bns-75',
    number: '75',
    act: 'BNS',
    title: 'Sexual harassment',
    description: 'A man committing any of the following acts: (i) physical contact and advances involving unwelcome and explicit sexual overtures; (ii) a demand or request for sexual favours; (iii) showing pornography against the will of a woman; (iv) making sexually coloured remarks, shall be guilty of the offence of sexual harassment.',
    punishment: 'For acts (i)-(iii): imprisonment up to 3 years, or fine, or both; For act (iv): imprisonment up to 1 year, or fine, or both',
    category: 'Offences Against Women',
    tags: ['sexual harassment', 'unwelcome advances', 'pornography', 'remarks']
  },
  {
    id: 'bns-76',
    number: '76',
    act: 'BNS',
    title: 'Assault or use of criminal force to woman with intent to disrobe',
    description: 'Any man who assaults or uses criminal force to any woman or abets such act with the intention of disrobing or compelling her to be naked, shall be punished.',
    punishment: 'Imprisonment for not less than 3 years, extendable to 7 years, and fine',
    category: 'Offences Against Women',
    tags: ['disrobing', 'assault', 'woman', 'criminal force', 'naked']
  },
  {
    id: 'bns-77',
    number: '77',
    act: 'BNS',
    title: 'Voyeurism',
    description: 'Any man who watches, or captures the image of a woman engaging in a private act in circumstances where she would usually have the expectation of not being observed either by the perpetrator or by any other person at the behest of the perpetrator or disseminates such image shall be punished.',
    punishment: 'First conviction: imprisonment not less than 1 year, extendable to 3 years, and fine; Subsequent: imprisonment not less than 3 years, extendable to 7 years, and fine',
    category: 'Offences Against Women',
    tags: ['voyeurism', 'privacy', 'image capture', 'private act']
  },
  {
    id: 'bns-78',
    number: '78',
    act: 'BNS',
    title: 'Stalking',
    description: 'Any man who follows a woman and contacts, or attempts to contact such woman to foster personal interaction repeatedly despite a clear indication of disinterest by such woman, or monitors the use by a woman of the internet, email or any other form of electronic communication, commits the offence of stalking.',
    punishment: 'First conviction: imprisonment up to 3 years, and fine; Subsequent conviction: imprisonment up to 5 years, and fine',
    category: 'Offences Against Women',
    tags: ['stalking', 'following', 'monitoring', 'electronic communication']
  },
  {
    id: 'bns-79',
    number: '79',
    act: 'BNS',
    title: 'Word, gesture or act intended to insult the modesty of a woman',
    description: 'Whoever, intending to insult the modesty of any woman, utters any word, makes any sound or gesture, or exhibits any object, intending that such word or sound shall be heard, or that such gesture or object shall be seen, by such woman, or intrudes upon the privacy of such woman, shall be punished.',
    punishment: 'Simple imprisonment up to 3 years, and fine',
    category: 'Offences Against Women',
    tags: ['modesty', 'insult', 'woman', 'gesture', 'privacy']
  },
  {
    id: 'bns-80',
    number: '80',
    act: 'BNS',
    title: 'Dowry death',
    description: 'Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of her marriage and it is shown that soon before her death she was subjected to cruelty or harassment by her husband or any relative of her husband for, or in connection with, any demand for dowry, such death shall be called "dowry death", and such husband or relative shall be deemed to have caused her death.',
    punishment: 'Imprisonment for not less than 7 years, extendable to imprisonment for life',
    category: 'Offences Against Women',
    tags: ['dowry death', 'dowry', 'cruelty', 'harassment', 'marriage']
  },
  {
    id: 'bns-82',
    number: '82',
    act: 'BNS',
    title: 'Bigamy — Marrying again during lifetime of husband or wife',
    description: 'Whoever, having a husband or wife living, marries in any case in which such marriage is void by reason of its taking place during the life of such husband or wife, shall be punished. The offence described in this section is not punishable if the first marriage has been declared void by a court of competent jurisdiction.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Marriage Offences',
    tags: ['bigamy', 'second marriage', 'husband', 'wife']
  },
  {
    id: 'bns-85',
    number: '85',
    act: 'BNS',
    title: 'Husband or relative of husband of a woman subjecting her to cruelty',
    description: 'Whoever, being the husband or the relative of the husband of a woman, subjects such woman to cruelty shall be punished. Explanation: "Cruelty" means (a) any wilful conduct which is of such a nature as is likely to drive the woman to commit suicide or to cause grave injury or danger to life, limb or health (mental or physical); or (b) harassment with a view to coercing her or any person related to her to meet any unlawful demand for any property or valuable security.',
    punishment: 'Imprisonment up to 3 years, and fine',
    category: 'Offences Against Women',
    tags: ['cruelty', 'husband', 'wife', 'dowry harassment', 'domestic violence']
  },
  {
    id: 'bns-86',
    number: '86',
    act: 'BNS',
    title: 'Cruelty by husband or his relatives with demand for dowry',
    description: 'Where the death of a woman is caused by any burns or bodily injury or occurs otherwise than under normal circumstances within seven years of marriage and it is shown that soon before her death she was subjected to cruelty by husband or his relatives in connection with demand for dowry, the Court shall presume that such person has caused the dowry death. This strengthens the presumption against the accused in dowry death cases.',
    punishment: 'Imprisonment for not less than 7 years, extendable to life imprisonment',
    category: 'Offences Against Women',
    tags: ['cruelty', 'dowry', 'death', 'presumption'],
    newProvision: true
  },
  {
    id: 'bns-87',
    number: '87',
    act: 'BNS',
    title: 'Kidnapping, abducting or inducing woman to compel her marriage',
    description: 'Whoever kidnaps or abducts any woman with intent that she may be compelled, or knowing it to be likely that she will be compelled, to marry any person against her will, or in order that she may be forced or seduced to illicit intercourse, shall be punished.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Women',
    tags: ['kidnapping', 'woman', 'forced marriage', 'illicit intercourse']
  },

  // ===== OFFENCES CAUSING DEATH =====
  {
    id: 'bns-100',
    number: '100',
    act: 'BNS',
    title: 'Culpable homicide',
    description: 'Whoever causes death by doing an act with the intention of causing death, or with the intention of causing such bodily injury as is likely to cause death, or with the knowledge that he is likely by such act to cause death, commits the offence of culpable homicide.',
    punishment: 'See Section 105 for punishment',
    category: 'Offences Against Body',
    tags: ['culpable homicide', 'death', 'intention', 'bodily injury']
  },
  {
    id: 'bns-101',
    number: '101',
    act: 'BNS',
    title: 'Murder',
    description: 'Culpable homicide is murder: (a) if the act is done with the intention of causing death; (b) if it is done with the intention of causing such bodily injury as the offender knows to be likely to cause the death; (c) if it is done with the intention of causing bodily injury sufficient in the ordinary course of nature to cause death; (d) if the person knows that the act is so imminently dangerous that it must, in all probability, cause death or such bodily injury as is likely to cause death.',
    punishment: 'Death, or imprisonment for life, and fine (Section 103)',
    category: 'Offences Against Body',
    tags: ['murder', 'homicide', 'death', 'intention to kill']
  },
  {
    id: 'bns-103',
    number: '103',
    act: 'BNS',
    title: 'Punishment for murder',
    description: 'Whoever commits murder shall be punished with death, or imprisonment for life, and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life, and fine',
    category: 'Offences Against Body',
    tags: ['murder', 'punishment', 'death penalty', 'life imprisonment']
  },
  {
    id: 'bns-104',
    number: '104',
    act: 'BNS',
    title: 'Punishment for murder by life-convict',
    description: 'Whoever, being under sentence of imprisonment for life, commits murder, shall be punished with death.',
    punishment: 'Death',
    category: 'Offences Against Body',
    tags: ['murder', 'life convict', 'death penalty']
  },
  {
    id: 'bns-105',
    number: '105',
    act: 'BNS',
    title: 'Punishment for culpable homicide not amounting to murder',
    description: 'Whoever commits culpable homicide not amounting to murder: (a) if the act is done with the intention of causing death, or of causing such bodily injury as is likely to cause death — Part I punishment applies; (b) if the act is done with the knowledge that it is likely to cause death but without intention — Part II punishment applies.',
    punishment: 'Part I: Imprisonment for life, or imprisonment up to 10 years, and fine; Part II: Imprisonment up to 10 years, or fine, or both',
    category: 'Offences Against Body',
    tags: ['culpable homicide', 'not murder', 'punishment']
  },
  {
    id: 'bns-106',
    number: '106',
    act: 'BNS',
    title: 'Causing death by negligence',
    description: 'Whoever causes death of any person by doing any rash or negligent act not amounting to culpable homicide shall be punished. BNS introduces enhanced punishment for death caused by rash or negligent driving compared to old IPC Section 304A.',
    punishment: 'Imprisonment up to 5 years, and fine; if by rash or negligent driving not amounting to Section 105 — imprisonment up to 7 years and fine',
    category: 'Offences Against Body',
    tags: ['death by negligence', 'rash act', 'negligent driving', 'accident'],
    newProvision: true
  },
  {
    id: 'bns-108',
    number: '108',
    act: 'BNS',
    title: 'Abetment of suicide',
    description: 'If any person commits suicide, whoever abets the commission of such suicide, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['abetment', 'suicide', 'instigate']
  },
  {
    id: 'bns-109',
    number: '109',
    act: 'BNS',
    title: 'Attempt to murder',
    description: 'Whoever does any act with such intention or knowledge, and under such circumstances that, if he by that act caused death, he would be guilty of murder, shall be punished with imprisonment of either description for a term which may extend to ten years, and shall also be liable to fine; and if hurt is caused to any person by such act, the offender shall be liable to imprisonment for life, or to such punishment as is hereinbefore mentioned.',
    punishment: 'Imprisonment up to 10 years, and fine; if hurt is caused — imprisonment for life',
    category: 'Offences Against Body',
    tags: ['attempt to murder', 'attempt', 'intention to kill']
  },

  // ===== OF HURT =====
  {
    id: 'bns-114',
    number: '114',
    act: 'BNS',
    title: 'Hurt',
    description: 'Whoever causes bodily pain, disease or infirmity to any person is said to cause hurt.',
    punishment: 'See Section 115 for punishment',
    category: 'Offences Against Body',
    tags: ['hurt', 'bodily pain', 'disease', 'infirmity']
  },
  {
    id: 'bns-115',
    number: '115',
    act: 'BNS',
    title: 'Voluntarily causing hurt',
    description: '(1) Whoever voluntarily causes hurt shall be punished with imprisonment of either description for a term which may extend to one year, or with fine which may extend to ten thousand rupees, or with both. (2) Whoever voluntarily causes hurt by means of any instrument for shooting, stabbing or cutting, or any instrument which, used as a weapon of offence, is likely to cause death, or by means of fire or any heated substance, or by means of any poison or corrosive substance, or by means of any explosive substance, or by means of any substance deleterious to the human body, or by means of any animal, shall be punished with imprisonment which may extend to three years, or with fine, or with both.',
    punishment: 'Simple hurt: imprisonment up to 1 year, or fine up to ₹10,000, or both; by dangerous means: imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Body',
    tags: ['hurt', 'voluntary', 'punishment', 'dangerous weapon']
  },
  {
    id: 'bns-116',
    number: '116',
    act: 'BNS',
    title: 'Grievous hurt',
    description: 'The following kinds of hurt only are designated as "grievous": Emasculation; Permanent privation of the sight of either eye; Permanent privation of the hearing of either ear; Privation of any member or joint; Destruction or permanent impairing of the powers of any member or joint; Permanent disfiguration of the head or face; Fracture or dislocation of a bone or tooth; Any hurt which endangers life or which causes the sufferer to be during the space of twenty days in severe bodily pain, or unable to follow his ordinary pursuits.',
    punishment: 'See Section 117 for punishment',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'emasculation', 'blindness', 'fracture']
  },
  {
    id: 'bns-117',
    number: '117',
    act: 'BNS',
    title: 'Voluntarily causing grievous hurt',
    description: 'Whoever voluntarily causes grievous hurt shall be punished with imprisonment of either description for a term which may extend to seven years, and shall also be liable to fine. If by dangerous weapons or means, enhanced punishment applies.',
    punishment: 'Imprisonment up to 7 years, and fine; by dangerous means — imprisonment for life or imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'voluntary', 'punishment']
  },
  {
    id: 'bns-118',
    number: '118',
    act: 'BNS',
    title: 'Voluntarily causing grievous hurt by dangerous weapons or means',
    description: 'Whoever voluntarily causes grievous hurt by means of any instrument for shooting, stabbing or cutting, or any instrument which, used as a weapon of offence, is likely to cause death, or by means of fire or heated substance, or by means of any poison or corrosive substance, or any explosive or deleterious substance, or by any animal, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['grievous hurt', 'dangerous weapon', 'acid', 'fire', 'poison']
  },
  {
    id: 'bns-124',
    number: '124',
    act: 'BNS',
    title: 'Voluntarily causing grievous hurt by use of acid',
    description: '(1) Whoever causes permanent or partial damage or deformity to, or burns or maims or disfigures or disables, any part or parts of the body of a person or causes grievous hurt by throwing acid on or by administering acid to that person, shall be punished. (2) Whoever throws or attempts to throw acid on any person or attempts to administer acid to any person shall be punished.',
    punishment: '(1) Imprisonment for not less than 10 years, extendable to life imprisonment, and fine; (2) Imprisonment for not less than 5 years, extendable to 7 years, and fine',
    category: 'Offences Against Body',
    tags: ['acid attack', 'grievous hurt', 'disfigurement', 'burns']
  },

  // ===== KIDNAPPING AND ABDUCTION =====
  {
    id: 'bns-137',
    number: '137',
    act: 'BNS',
    title: 'Kidnapping',
    description: 'Kidnapping is of two kinds: kidnapping from India, and kidnapping from lawful guardianship. Whoever conveys any person beyond the limits of India without the consent of that person, or of some person legally authorised to consent on behalf of that person, is said to kidnap that person from India. Whoever takes or entices any minor under sixteen years of age if a male, or under eighteen years of age if a female, or any person of unsound mind, out of the keeping of the lawful guardian of such minor or person of unsound mind, without the consent of such guardian, is said to kidnap such minor or person from lawful guardianship.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping', 'lawful guardianship', 'minor', 'India']
  },
  {
    id: 'bns-138',
    number: '138',
    act: 'BNS',
    title: 'Abduction',
    description: 'Whoever by force compels, or by any deceitful means induces, any person to go from any place, is said to abduct that person.',
    punishment: 'N/A (Definitional)',
    category: 'Kidnapping & Abduction',
    tags: ['abduction', 'force', 'deceit', 'inducement']
  },
  {
    id: 'bns-140',
    number: '140',
    act: 'BNS',
    title: 'Kidnapping or abducting in order to murder or for ransom',
    description: 'Whoever kidnaps or abducts any person in order that such person may be murdered or may be so disposed of as to be put in danger of being murdered, or kidnaps or abducts for ransom, threatening death or hurt, shall be punished.',
    punishment: 'Imprisonment for life or rigorous imprisonment up to 10 years, and fine; for ransom — death, or imprisonment for life, and fine',
    category: 'Kidnapping & Abduction',
    tags: ['kidnapping', 'murder', 'ransom', 'death penalty']
  },

  // ===== OFFENCES AGAINST STATE (NEW CHAPTER) =====
  {
    id: 'bns-147',
    number: '147',
    act: 'BNS',
    title: 'Waging, or attempting to wage war, or abetting waging of war, against the Government of India',
    description: 'Whoever wages war against the Government of India, or attempts to wage such war, or abets the waging of such war, shall be punished with death, or imprisonment for life and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life, and fine',
    category: 'Offences Against State',
    tags: ['war', 'government of india', 'treason', 'death penalty']
  },
  {
    id: 'bns-148',
    number: '148',
    act: 'BNS',
    title: 'Conspiracy to commit offences punishable by section 147',
    description: 'Whoever within or without India conspires to commit any of the offences punishable by section 147, or conspires to overawe, by means of criminal force or the show of criminal force, the Central Government or any State Government, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Offences Against State',
    tags: ['conspiracy', 'war', 'government', 'criminal force']
  },
  {
    id: 'bns-150',
    number: '150',
    act: 'BNS',
    title: 'Acts endangering sovereignty, unity and integrity of India',
    description: 'Whoever, purposely or knowingly, by words, either spoken or written, or by signs, or by visible representation, or by electronic communication or by use of financial mean, or otherwise, excites or attempts to excite, secession or armed rebellion or subversive activities, or encourages feelings of separatist activities or endangers sovereignty or unity and integrity of India; or indulges in or commits any such act shall be punished. This replaces the old sedition law (IPC 124A) with a more specific provision.',
    punishment: 'Imprisonment for life, or imprisonment up to 7 years, and fine',
    category: 'Offences Against State',
    tags: ['sovereignty', 'unity', 'integrity', 'sedition replacement', 'secession', 'armed rebellion'],
    newProvision: true
  },
  {
    id: 'bns-152',
    number: '152',
    act: 'BNS',
    title: 'Acts endangering sovereignty, unity and integrity of India',
    description: 'Whoever, purposely or knowingly, by words, either spoken or written, or by signs, or by visible representation, or by electronic communication or by use of financial means, or otherwise, excites or attempts to excite, secession or armed rebellion or subversive activities, or encourages feelings of separatist activities or endangers sovereignty or unity and integrity of India; or indulges in or commits any such act shall be punished. This replaces the old IPC Section 124A (Sedition).',
    punishment: 'Imprisonment for life, or imprisonment up to 7 years, and fine',
    category: 'Offences Against State',
    tags: ['sedition', 'sovereignty', 'subversive activities', 'separatism', 'electronic communication'],
    newProvision: true
  },

  // ===== ORGANISED CRIME & TERRORISM (NEW IN BNS) =====
  {
    id: 'bns-111',
    number: '111',
    act: 'BNS',
    title: 'Organised crime',
    description: 'Any continuing unlawful activity including kidnapping, robbery, vehicle theft, extortion, land grabbing, contract killing, economic offence, cyber-crimes, human trafficking for sexual exploitation or for forced labour, or manufacturing or sale of prohibited arms, or running organised crime syndicates. Where organised crime results in death of any person, the leader/organiser/member shall be punished with death or imprisonment for life and shall also be liable to fine not less than ten lakh rupees.',
    punishment: 'Death or imprisonment for life and fine not less than ₹10 lakh if death results; otherwise imprisonment for not less than 5 years extendable to life, and fine not less than ₹5 lakh',
    category: 'Offences Against State',
    tags: ['organised crime', 'syndicate', 'kidnapping', 'extortion', 'cyber crime', 'human trafficking'],
    newProvision: true
  },
  {
    id: 'bns-112',
    number: '112',
    act: 'BNS',
    title: 'Petty organised crime',
    description: 'Any organised crime committed as a member of a group or gang involving theft, snatching, cheating, unauthorised selling of tickets, unauthorised betting or gambling, selling of public examination question papers or answer sheets, or any criminal act of intimidation, or any other offence punishable with imprisonment for three years or more, shall be punished.',
    punishment: 'Imprisonment for not less than 1 year, extendable to 7 years, and fine',
    category: 'Offences Against State',
    tags: ['petty organised crime', 'snatching', 'gambling', 'ticket selling', 'question paper leak'],
    newProvision: true
  },
  {
    id: 'bns-113',
    number: '113',
    act: 'BNS',
    title: 'Terrorist act',
    description: 'Whoever does any act with intent to threaten or likely to threaten the unity, integrity, sovereignty, security, or economic security of India, or with intent to strike terror or likely to strike terror in the people or any section of the people in India or in any foreign country, by using bombs, dynamite or other explosive substances or inflammable substances or firearms or other lethal weapons or poisonous or noxious gases or other chemicals or by any other substances of a hazardous nature or by any other means of whatever nature to cause or likely to cause death or injury, damage to property, disruption of essential supplies, or damage to monetary stability by way of currency notes or coins, commits a terrorist act.',
    punishment: 'Death or imprisonment for life if death of any person results; otherwise imprisonment for not less than 5 years extendable to life, and fine not less than ₹5 lakh',
    category: 'Offences Against State',
    tags: ['terrorism', 'terrorist act', 'bomb', 'explosive', 'death penalty', 'sovereignty'],
    newProvision: true
  },

  // ===== OFFENCES AGAINST PUBLIC TRANQUILITY =====
  {
    id: 'bns-189',
    number: '189',
    act: 'BNS',
    title: 'Unlawful assembly',
    description: 'An assembly of five or more persons is designated an "unlawful assembly" if the common object of the persons composing that assembly is to overawe by criminal force any government, to resist execution of law, to commit mischief or criminal trespass, to enforce any right by criminal force, or to compel any person to do what he is not legally bound to do. Being a member of an unlawful assembly is punishable. Being armed with a deadly weapon while being a member of an unlawful assembly attracts enhanced punishment.',
    punishment: 'Being member: imprisonment up to 6 months, or fine, or both; armed with weapon: imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['unlawful assembly', 'five persons', 'common object', 'criminal force']
  },
  {
    id: 'bns-190',
    number: '190',
    act: 'BNS',
    title: 'Every member of unlawful assembly guilty of offence committed in prosecution of common object',
    description: 'If an offence is committed by any member of an unlawful assembly in prosecution of the common object of that assembly, or such as the members of that assembly knew to be likely to be committed in prosecution of that object, every person who, at the time of the committing of that offence, is a member of the same assembly, is guilty of that offence.',
    punishment: 'Same as the offence committed',
    category: 'Offences Against Public Tranquility',
    tags: ['common object', 'vicarious liability', 'unlawful assembly']
  },
  {
    id: 'bns-191',
    number: '191',
    act: 'BNS',
    title: 'Rioting',
    description: 'Whenever force or violence is used by an unlawful assembly, or by any member thereof, in prosecution of the common object of such assembly, every member of such assembly is guilty of the offence of rioting.',
    punishment: 'Simple rioting: imprisonment up to 2 years, or fine, or both; armed with deadly weapon: imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Public Tranquility',
    tags: ['rioting', 'force', 'violence', 'unlawful assembly']
  },
  {
    id: 'bns-196',
    number: '196',
    act: 'BNS',
    title: 'Promoting enmity between different groups on grounds of religion, race, etc., and acts prejudicial to maintenance of harmony',
    description: 'Whoever by words, either spoken or written, or by signs or by visible representations or by electronic communication or otherwise, promotes or attempts to promote, on grounds of religion, race, place of birth, residence, language, caste or community, disharmony or feelings of enmity, hatred or ill-will between different groups, or commits any act which is prejudicial to the maintenance of harmony between different groups and which disturbs or is likely to disturb the public tranquility, shall be punished. BNS adds "electronic communication" as a new medium.',
    punishment: 'Imprisonment up to 3 years, or fine, or both; if in place of worship — imprisonment up to 5 years and fine',
    category: 'Offences Against Public Tranquility',
    tags: ['enmity', 'religion', 'race', 'caste', 'harmony', 'electronic communication']
  },

  // ===== OFFENCES AGAINST PROPERTY =====
  {
    id: 'bns-303',
    number: '303',
    act: 'BNS',
    title: 'Theft',
    description: 'Whoever, intending to take dishonestly any moveable property out of the possession of any person without that person\'s consent, moves that property in order to such taking, is said to commit theft. Punishment for theft: imprisonment up to 3 years, or fine, or both.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Against Property',
    tags: ['theft', 'moveable property', 'dishonest', 'consent']
  },
  {
    id: 'bns-305',
    number: '305',
    act: 'BNS',
    title: 'Theft in dwelling house',
    description: 'Whoever commits theft in any building, tent or vessel, which building, tent or vessel is used as a human dwelling, or used for the custody of property, shall be punished.',
    punishment: 'Imprisonment up to 7 years, and fine',
    category: 'Offences Against Property',
    tags: ['theft', 'dwelling house', 'building']
  },
  {
    id: 'bns-308',
    number: '308',
    act: 'BNS',
    title: 'Extortion',
    description: 'Whoever intentionally puts any person in fear of any injury to that person, or to any other, and thereby dishonestly induces the person so put in fear to deliver to any person any property or valuable security, commits "extortion".',
    punishment: 'Imprisonment up to 3 years, or fine, or both; by threat of death/grievous hurt — imprisonment up to 10 years and fine',
    category: 'Offences Against Property',
    tags: ['extortion', 'fear', 'injury', 'property']
  },
  {
    id: 'bns-309',
    number: '309',
    act: 'BNS',
    title: 'Robbery',
    description: 'In all robbery there is either theft or extortion. Theft is "robbery" if the offender voluntarily causes or attempts to cause death, hurt or wrongful restraint, or fear of instant death, hurt, or wrongful restraint. Extortion is "robbery" when committed in the presence of the person put in fear.',
    punishment: 'Rigorous imprisonment up to 10 years, and fine; on highway between sunset and sunrise — imprisonment up to 14 years',
    category: 'Offences Against Property',
    tags: ['robbery', 'theft', 'extortion', 'force']
  },
  {
    id: 'bns-310',
    number: '310',
    act: 'BNS',
    title: 'Dacoity',
    description: 'When five or more persons conjointly commit or attempt to commit a robbery, every person so committing, attempting or aiding, is said to commit "dacoity".',
    punishment: 'Imprisonment for life, or rigorous imprisonment up to 10 years, and fine; with murder — death, or imprisonment for life and fine',
    category: 'Offences Against Property',
    tags: ['dacoity', 'gang robbery', 'five persons']
  },
  {
    id: 'bns-316',
    number: '316',
    act: 'BNS',
    title: 'Criminal breach of trust',
    description: 'Whoever, being in any manner entrusted with property, or with any dominion over property, dishonestly misappropriates or converts to his own use that property, or dishonestly uses or disposes of that property in violation of any direction of law prescribing the mode in which such trust is to be discharged, or of any legal contract, commits "criminal breach of trust".',
    punishment: 'Imprisonment up to 3 years, or fine, or both; by clerk/servant — up to 7 years and fine; by public servant/banker/merchant — imprisonment for life, or up to 10 years, and fine',
    category: 'Criminal Breach of Trust',
    tags: ['breach of trust', 'misappropriation', 'entrusted property']
  },
  {
    id: 'bns-318',
    number: '318',
    act: 'BNS',
    title: 'Cheating',
    description: 'Whoever, by deceiving any person, fraudulently or dishonestly induces the person so deceived to deliver any property to any person, or to consent that any person shall retain any property, or intentionally induces the person so deceived to do or omit to do anything which he would not do or omit if he were not so deceived, and which act or omission causes or is likely to cause damage or harm to that person in body, mind, reputation or property, is said to "cheat".',
    punishment: 'Imprisonment up to 3 years, or fine, or both; inducing delivery of property — imprisonment up to 7 years, and fine',
    category: 'Fraud & Cheating',
    tags: ['cheating', 'deception', 'fraud', 'inducement']
  },
  {
    id: 'bns-319',
    number: '319',
    act: 'BNS',
    title: 'Cheating by personation',
    description: 'A person is said to "cheat by personation" if he cheats by pretending to be some other person, or by knowingly substituting one person for another, or representing that he or any other person is a person other than he or such other person really is.',
    punishment: 'Imprisonment up to 5 years, or fine, or both',
    category: 'Fraud & Cheating',
    tags: ['cheating', 'personation', 'impersonation', 'identity fraud']
  },

  // ===== FORGERY =====
  {
    id: 'bns-336',
    number: '336',
    act: 'BNS',
    title: 'Forgery',
    description: 'Whoever makes any false documents or false electronic record or part of a document or electronic record, with intent to cause damage or injury, to the public or to any person, or to support any claim or title, or to cause any person to part with property, or with intent to commit fraud or that fraud may be committed, commits forgery.',
    punishment: 'Imprisonment up to 2 years, or fine, or both; forgery for cheating — up to 7 years, and fine',
    category: 'Forgery',
    tags: ['forgery', 'false document', 'electronic record', 'fraud']
  },
  {
    id: 'bns-338',
    number: '338',
    act: 'BNS',
    title: 'Forgery of valuable security, will, etc.',
    description: 'Whoever forges a document which purports to be a valuable security or a will, or an authority to adopt a son, or which purports to give authority to any person to make or transfer any valuable security, or to receive money, movable property, or valuable security, or any document purporting to be an acquittance or receipt, shall be punished.',
    punishment: 'Imprisonment for life, or imprisonment up to 10 years, and fine',
    category: 'Forgery',
    tags: ['forgery', 'valuable security', 'will', 'authority']
  },

  // ===== DEFAMATION & CRIMINAL INTIMIDATION =====
  {
    id: 'bns-351',
    number: '351',
    act: 'BNS',
    title: 'Criminal intimidation',
    description: 'Whoever threatens another with any injury to his person, reputation or property, or to the person or reputation of any one in whom that person is interested, with intent to cause alarm or to cause that person to do any act which he is not legally bound to do, or to omit to do any act which that person is legally entitled to do, commits criminal intimidation.',
    punishment: 'Imprisonment up to 2 years, or fine, or both; if threat of death/grievous hurt — imprisonment up to 7 years, or fine, or both',
    category: 'Defamation & Criminal Intimidation',
    tags: ['criminal intimidation', 'threat', 'alarm', 'injury']
  },
  {
    id: 'bns-353',
    number: '353',
    act: 'BNS',
    title: 'Statements conducing to public mischief',
    description: 'Whoever makes, publishes or circulates any statement, rumour or report which he knows or has reason to believe to be false, intending to cause, or which is likely to cause, fear or alarm to the public or to any section of the public whereby any person may be induced to commit an offence against the State or against the public tranquility.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Defamation & Criminal Intimidation',
    tags: ['public mischief', 'false statement', 'rumour', 'alarm', 'fake news']
  },
  {
    id: 'bns-356',
    number: '356',
    act: 'BNS',
    title: 'Defamation',
    description: 'Whoever, by words either spoken or intended to be read, or by signs or by visible representations, makes or publishes any imputation concerning any person intending to harm, or knowing or having reason to believe that such imputation will harm, the reputation of such person, is said to defame that person. Ten exceptions are provided including truth for public good, good faith opinion on public conduct, fair comment on public questions, and others.',
    punishment: 'Simple imprisonment up to 2 years, or fine, or both',
    category: 'Defamation & Criminal Intimidation',
    tags: ['defamation', 'reputation', 'imputation', 'publication']
  },

  // ===== OFFENCES AGAINST PUBLIC HEALTH =====
  {
    id: 'bns-270',
    number: '270',
    act: 'BNS',
    title: 'Public nuisance',
    description: 'A person is guilty of a public nuisance who does any act or is guilty of an illegal omission which causes any common injury, danger or annoyance to the public or to the people in general who dwell or occupy property in the vicinity.',
    punishment: 'Fine up to ₹1000',
    category: 'Offences Against Public Health',
    tags: ['public nuisance', 'common injury', 'annoyance']
  },
  {
    id: 'bns-271',
    number: '271',
    act: 'BNS',
    title: 'Negligent act likely to spread infection of disease dangerous to life',
    description: 'Whoever unlawfully or negligently does any act which is, and which he knows or has reason to believe to be, likely to spread the infection of any disease dangerous to life, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine, or both',
    category: 'Offences Against Public Health',
    tags: ['infectious disease', 'negligence', 'public health']
  },
  {
    id: 'bns-274',
    number: '274',
    act: 'BNS',
    title: 'Adulteration of food or drink intended for sale',
    description: 'Whoever adulterates any article of food or drink, so as to make such article noxious as food or drink, intending to sell such article as food or drink, or knowing it to be likely that the same will be sold as food or drink, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹5000, or both',
    category: 'Offences Against Public Health',
    tags: ['adulteration', 'food', 'drink', 'sale']
  },
  {
    id: 'bns-276',
    number: '276',
    act: 'BNS',
    title: 'Adulteration of drugs',
    description: 'Whoever adulterates any drug or medical preparation in such a manner as to lessen the efficacy or change the operation of such drug or medical preparation, or to make it noxious, intending that it shall be sold or used for any medicinal purpose, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹5000, or both',
    category: 'Offences Against Public Health',
    tags: ['adulteration', 'drugs', 'medical preparation']
  },
  {
    id: 'bns-281',
    number: '281',
    act: 'BNS',
    title: 'Rash driving or riding on a public way',
    description: 'Whoever drives any vehicle, or rides, on any public way in a manner so rash or negligent as to endanger human life, or to be likely to cause hurt or injury to any other person, shall be punished.',
    punishment: 'Imprisonment up to 6 months, or fine up to ₹1000, or both',
    category: 'Offences Against Public Health',
    tags: ['rash driving', 'negligent driving', 'public way']
  },

  // ===== OFFENCES RELATING TO RELIGION =====
  {
    id: 'bns-298',
    number: '298',
    act: 'BNS',
    title: 'Injuring or defiling place of worship with intent to insult the religion of any class',
    description: 'Whoever destroys, damages or defiles any place of worship, or any object held sacred by any class of persons with the intention of thereby insulting the religion of any class of persons or with the knowledge that any class of persons is likely to consider such destruction as an insult to their religion, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences Relating to Religion',
    tags: ['place of worship', 'defilement', 'religion', 'insult']
  },
  {
    id: 'bns-299',
    number: '299',
    act: 'BNS',
    title: 'Deliberate and malicious acts intended to outrage religious feelings',
    description: 'Whoever, with deliberate and malicious intention of outraging the religious feelings of any class of citizens of India, by words, either spoken or written, or by signs or by visible representations or otherwise, insults or attempts to insult the religion or the religious beliefs of that class, shall be punished.',
    punishment: 'Imprisonment up to 3 years, or fine, or both',
    category: 'Offences Relating to Religion',
    tags: ['religious feelings', 'outrage', 'deliberate insult']
  },

  // ===== OFFENCES BY PUBLIC SERVANTS =====
  {
    id: 'bns-198',
    number: '198',
    act: 'BNS',
    title: 'Public servant disobeying law, with intent to cause injury to any person',
    description: 'Whoever, being a public servant, knowingly disobeys any direction of the law as to the way in which he is to conduct himself as such public servant, intending to cause, or knowing it to be likely that he will, by such disobedience, cause injury to any person, shall be punished.',
    punishment: 'Simple imprisonment up to 1 year, or fine, or both',
    category: 'Offences by Public Servants',
    tags: ['public servant', 'disobedience', 'injury']
  },
  {
    id: 'bns-204',
    number: '204',
    act: 'BNS',
    title: 'Personating a public servant',
    description: 'Whoever pretends to hold any particular office as a public servant, knowing that he does not hold such office or falsely personates any other person holding such office, and in such assumed character does or attempts to do any act under colour of such office, shall be punished.',
    punishment: 'Imprisonment up to 2 years, or fine, or both',
    category: 'Offences by Public Servants',
    tags: ['personation', 'public servant', 'impersonation']
  },

  // ===== OFFENCES AGAINST PUBLIC JUSTICE =====
  {
    id: 'bns-229',
    number: '229',
    act: 'BNS',
    title: 'Giving false evidence',
    description: 'Whoever intentionally gives false evidence in any stage of a judicial proceeding, or fabricates false evidence for the purpose of being used in any stage of a judicial proceeding, shall be punished.',
    punishment: 'In judicial proceedings: imprisonment up to 7 years and fine; in other cases: imprisonment up to 3 years and fine',
    category: 'Offences Against Public Justice',
    tags: ['false evidence', 'perjury', 'judicial proceeding']
  },
  {
    id: 'bns-238',
    number: '238',
    act: 'BNS',
    title: 'Causing disappearance of evidence of offence, or giving false information to screen offender',
    description: 'Whoever, knowing or having reason to believe that an offence has been committed, causes any evidence of the commission of that offence to disappear, with the intention of screening the offender from legal punishment, or with that intention gives any information respecting the offence which he knows or believes to be false, shall be punished.',
    punishment: 'Proportional to the offence — if death penalty offence: up to 7 years and fine; life/10+ years: up to 3 years and fine',
    category: 'Offences Against Public Justice',
    tags: ['evidence tampering', 'screening offender', 'false information']
  },

  // ===== CRIMINAL TRESPASS =====
  {
    id: 'bns-329',
    number: '329',
    act: 'BNS',
    title: 'Criminal trespass and house-trespass',
    description: 'Whoever enters into or upon property in the possession of another with intent to commit an offence or to intimidate, insult or annoy any person in possession, commits criminal trespass. Whoever commits criminal trespass by entering into or remaining in any building, tent, or vessel used as a human dwelling or for custody of property, commits house-trespass.',
    punishment: 'Criminal trespass: imprisonment up to 3 months, or fine up to ₹5000, or both; house-trespass: imprisonment up to 1 year, or fine up to ₹5000, or both',
    category: 'Offences Against Property',
    tags: ['criminal trespass', 'house trespass', 'property', 'dwelling']
  },

  // ===== MISCHIEF =====
  {
    id: 'bns-324',
    number: '324',
    act: 'BNS',
    title: 'Mischief',
    description: 'Whoever with intent to cause, or knowing that he is likely to cause, wrongful loss or damage to the public or to any person, causes the destruction of any property, or any such change in any property or in the situation thereof as destroys or diminishes its value or utility, or affects it injuriously, commits "mischief".',
    punishment: 'Imprisonment up to 3 months, or fine, or both; mischief causing damage of ₹25,000+ — imprisonment up to 2 years, or fine, or both',
    category: 'Offences Against Property',
    tags: ['mischief', 'property damage', 'destruction', 'wrongful loss']
  },

  // ===== NEW BNS PROVISIONS =====
  {
    id: 'bns-226',
    number: '226',
    act: 'BNS',
    title: 'Attempt to commit suicide to compel or restraining exercise of lawful power',
    description: 'Whoever attempts to commit suicide with the intent to compel or restrain any public servant from discharging his official duty shall be punished. This is different from general attempt to suicide and criminalizes specifically suicide attempts used as coercion against public servants.',
    punishment: 'Simple imprisonment up to 1 year, or fine, or both',
    category: 'Offences Against Body',
    tags: ['suicide attempt', 'compel', 'public servant', 'coercion'],
    newProvision: true
  },
  {
    id: 'bns-96',
    number: '96',
    act: 'BNS',
    title: 'Procuration of minor girl',
    description: 'Whoever, by any means whatsoever, induces any minor girl under the age of eighteen years to go from any place or to do any act with intent that such girl may be, or knowing that it is likely that she will be, forced or seduced to illicit intercourse with another person shall be punishable.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Women',
    tags: ['procuration', 'minor girl', 'illicit intercourse']
  },
  {
    id: 'bns-143',
    number: '143',
    act: 'BNS',
    title: 'Trafficking of person',
    description: 'Whoever, for the purpose of exploitation, recruits, transports, harbours, transfers, or receives a person or persons, by using threats or using force or any other form of coercion, or by abduction, or by practising fraud, or deception, or by abuse of power, or by inducement, including the giving or receiving of payments or benefits, commits the offence of trafficking.',
    punishment: 'Rigorous imprisonment for not less than 7 years, extendable to 10 years, and fine; trafficking of minor — RI not less than 10 years, extendable to life, and fine; trafficking more than one person — RI not less than 14 years, extendable to life, and fine',
    category: 'Offences Against Body',
    tags: ['trafficking', 'exploitation', 'coercion', 'abduction', 'minor'],
    newProvision: true
  },
  {
    id: 'bns-144',
    number: '144',
    act: 'BNS',
    title: 'Exploitation of a trafficked person',
    description: 'Whoever knowingly or having reason to believe that a person has been trafficked, exploits such person in any manner including physical exploitation, any form of sexual exploitation, slavery or practices similar to slavery, servitude, or the forced removal of organs, commits the offence of exploitation of a trafficked person.',
    punishment: 'Rigorous imprisonment for not less than 5 years, extendable to 7 years, and fine',
    category: 'Offences Against Body',
    tags: ['exploitation', 'trafficked person', 'slavery', 'servitude'],
    newProvision: true
  },

  // ===== SNATCHING (NEW PROVISION) =====
  {
    id: 'bns-304',
    number: '304',
    act: 'BNS',
    title: 'Snatching',
    description: 'Whoever commits theft, with the intention to cause hurt or wrongful restraint or fear of hurt or wrongful restraint to any person, by suddenly or quickly or forcibly seizing or securing or grabbing or taking away from any person any moveable property, commits snatching. This is a new offence introduced under BNS.',
    punishment: 'Imprisonment up to 3 years, and fine',
    category: 'Offences Against Property',
    tags: ['snatching', 'theft', 'forcible', 'new provision'],
    newProvision: true
  },

  // ===== HIT AND RUN (NEW PROVISION) =====
  {
    id: 'bns-106-2',
    number: '106(2)',
    act: 'BNS',
    title: 'Hit and run — fleeing after causing death by rash or negligent driving',
    description: 'Whoever causes death of any person by rash and negligent driving of vehicle not amounting to culpable homicide, and escapes without reporting it to a police officer or a Magistrate soon after the incident, shall be punished. This is a new enhanced provision for hit-and-run cases.',
    punishment: 'Imprisonment up to 10 years, and fine',
    category: 'Offences Against Body',
    tags: ['hit and run', 'death', 'rash driving', 'fleeing', 'new provision'],
    newProvision: true
  },

  // ===== MOB LYNCHING (NEW PROVISION) =====
  {
    id: 'bns-103-2',
    number: '103(2)',
    act: 'BNS',
    title: 'Murder by mob — punishment for mob lynching',
    description: 'When a group of five or more persons acting in concert commits murder on the ground of race, caste or community, sex, place of birth, language, personal belief or any other similar ground, each member of such group shall be punished with death or with imprisonment for life, and shall also be liable to fine.',
    punishment: 'Death, or imprisonment for life, and fine',
    category: 'Offences Against Body',
    tags: ['mob lynching', 'murder', 'group', 'race', 'caste', 'death penalty'],
    newProvision: true
  }
];
