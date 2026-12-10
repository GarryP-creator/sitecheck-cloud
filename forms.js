/* =====================================================================
   SiteCheck — form definitions

   Every form in the app. Shared by index.html and by induct.html, the
   public pre-arrival induction page, so the two can never drift apart.

   Adding a form needs no other change anywhere: copy a block and change
   the questions.

   item types: check | text | textarea | number | date | tel | select
               | photo | file | risk | sign | repeat | talk | activity
               | method
   ===================================================================== */
const FORMS = [
{
  id:'f01', code:'F01', cat:'checklist',
  title:'Site Set-Up / Pre-Start Checklist',
  desc:'Complete before works begin on any new site',
  sections:[
    {title:'Notification & documents', items:[
      {id:'a1',type:'check',text:'F10 notification submitted to HSE where the project is notifiable',
       guide:'Notifiable if the work lasts longer than 30 working days AND has more than 20 workers on site at any one time, or exceeds 500 person days.'},
      {id:'a2',type:'check',text:'Copy of the F10 displayed where workers can read it'},
      {id:'a3',type:'check',text:'Construction Phase Plan in place, site-specific and available on site',
       guide:'Required for every project, notifiable or not, before the construction phase starts.'},
      {id:'a4',type:'check',text:'Pre-Construction Information received from the client / Principal Designer'},
      {id:'a5',type:'check',text:'Arrangements agreed for the Health & Safety File'},
    ]},
    {title:'Site set-up', items:[
      {id:'b1',type:'check',text:'Site boundary secure — hoarding, fencing and gates in good order'},
      {id:'b2',type:'check',text:'Site signage in place at all entrances (site rules, PPE, no unauthorised entry)'},
      {id:'b3',type:'check',text:'Traffic and pedestrian routes separated, one-way system agreed where needed'},
      {id:'b4',type:'check',text:'Welfare facilities available and ready for use before work starts',
       guide:'Schedule 2 welfare must be in place from day one, not fitted later.'},
      {id:'b5',type:'check',text:'Induction procedure in place and induction area identified'},
    ]},
    {title:'Emergency arrangements', items:[
      {id:'c1',type:'check',text:'Emergency procedures written, displayed and covered at induction'},
      {id:'c2',type:'check',text:'Fire points, extinguishers and assembly point in place and signed'},
      {id:'c3',type:'check',text:'First aid provision adequate for the number of workers and risk level'},
      {id:'c4',type:'text',text:'Name of appointed first aider / person'},
      {id:'c5',type:'text',text:'Nearest A&E hospital'},
      {id:'c6',type:'check',text:'Site address and what3words displayed for emergency services'},
    ]},
    {title:'Sign off', items:[
      {id:'d1',type:'textarea',text:'Actions required before work may start'},
      {id:'d2',type:'photo',text:'Site set-up photos'},
    ]},
  ]
},
{
  id:'f02', code:'F02', cat:'checklist',
  title:'Weekly Site Safety Inspection',
  desc:'Routine walk-round of the live site',
  sections:[
    {title:'Access & housekeeping', items:[
      {id:'a1',type:'check',text:'Access and egress routes clear, level and well lit'},
      {id:'a2',type:'check',text:'Housekeeping to a good standard, waste cleared and segregated'},
      {id:'a3',type:'check',text:'Materials stacked and stored safely'},
      {id:'a4',type:'check',text:'Trailing leads and hoses managed, no trip hazards on walkways'},
    ]},
    {title:'Work at height', items:[
      {id:'b1',type:'check',text:'Scaffold inspected within the last 7 days and scafftag current',
       guide:'Also required after alteration or any event likely to have affected stability.'},
      {id:'b2',type:'check',text:'Edge protection, guardrails and toe boards complete'},
      {id:'b3',type:'check',text:'Ladders used only for short-duration low-risk work, secured and in good condition'},
      {id:'b4',type:'check',text:'MEWPs in test, operators trained, harness and lanyard used in a boom lift'},
      {id:'b5',type:'check',text:'Fragile surfaces and openings covered, fixed and marked'},
    ]},
    {title:'Excavations & structures', items:[
      {id:'c1',type:'check',text:'Excavations supported or battered, inspected at the start of each shift'},
      {id:'c2',type:'check',text:'Excavations barriered, with safe access and spoil kept back from the edge'},
      {id:'c3',type:'check',text:'Buried and overhead services identified, marked and permits in force'},
      {id:'c4',type:'check',text:'Temporary works in accordance with the design, sign-off held on site'},
    ]},
    {title:'Plant, equipment & substances', items:[
      {id:'d1',type:'check',text:'Plant in test, daily pre-use checks recorded, operators hold valid tickets'},
      {id:'d2',type:'check',text:'Lifting equipment has current thorough examination and lift plan'},
      {id:'d3',type:'check',text:'110v tools used, PAT in date, no damaged leads'},
      {id:'d4',type:'check',text:'COSHH substances stored correctly, assessments available and understood'},
      {id:'d5',type:'check',text:'Dust, noise and vibration controls in use (on-tool extraction, water suppression)'},
      {id:'d6',type:'check',text:'Gas bottles secured upright, stored apart, fire points nearby'},
    ]},
    {title:'People', items:[
      {id:'e1',type:'check',text:'All operatives inducted and carrying valid cards'},
      {id:'e2',type:'check',text:'PPE worn correctly — helmet, hi-vis, boots, plus task-specific'},
      {id:'e3',type:'check',text:'RAMS briefed to the gang and signed, work matches the method'},
      {id:'e4',type:'check',text:'Permits to work in force where required and being followed'},
      {id:'e5',type:'number',text:'Number of operatives on site at time of inspection'},
    ]},
    {title:'Findings', items:[
      {id:'f1',type:'select',text:'Overall site standard',options:['Good','Acceptable','Requires improvement','Unacceptable — stop work']},
      {id:'f2',type:'textarea',text:'Observations and actions raised'},
      {id:'f3',type:'text',text:'Actions to be closed out by (name)'},
      {id:'f4',type:'date',text:'Close-out date'},
      {id:'f5',type:'photo',text:'Evidence photos'},
    ]},
  ]
},
{
  id:'f03', code:'F03', cat:'checklist',
  title:'CDM 2015 Duty Holder Compliance Check',
  desc:'Confirm the CDM appointments and duties are actually in place',
  sections:[
    {title:'Client duties', items:[
      {id:'a1',type:'check',text:'Client has been made aware of their duties under CDM 2015'},
      {id:'a2',type:'check',text:'Principal Designer appointed in writing (where more than one contractor)'},
      {id:'a3',type:'check',text:'Principal Contractor appointed in writing (where more than one contractor)'},
      {id:'a4',type:'check',text:'Adequate time and resource allowed in the programme for the work to be done safely'},
      {id:'a5',type:'check',text:'Client has checked the arrangements are being maintained through the project'},
      {id:'a6',type:'select',text:'Project type',options:['Commercial','Domestic client','Public sector','Other']},
    ]},
    {title:'Design & pre-construction', items:[
      {id:'b1',type:'check',text:'Designers have eliminated, reduced or controlled foreseeable risks so far as reasonably practicable'},
      {id:'b2',type:'check',text:'Residual design risks recorded and communicated to those who need them'},
      {id:'b3',type:'check',text:'Pre-Construction Information issued to every designer and contractor'},
      {id:'b4',type:'check',text:'Asbestos survey obtained for refurbishment or demolition works'},
    ]},
    {title:'Construction phase', items:[
      {id:'c1',type:'check',text:'Construction Phase Plan prepared before the construction phase began'},
      {id:'c2',type:'check',text:'Plan reviewed and updated as the work has changed'},
      {id:'c3',type:'check',text:'Contractors given sufficient information, instruction, training and supervision'},
      {id:'c4',type:'check',text:'Workers consulted and engaged on health and safety matters'},
      {id:'c5',type:'check',text:'Health & Safety File being compiled and kept up to date'},
    ]},
    {title:'Notes', items:[
      {id:'d1',type:'textarea',text:'Gaps identified and who is responsible for closing them'},
    ]}
  ]
},
{
  id:'f04', code:'F04', cat:'checklist',
  title:'Welfare Facilities Check',
  desc:'CDM 2015 Schedule 2 requirements',
  sections:[
    {title:'Sanitary & washing', items:[
      {id:'a1',type:'check',text:'Sufficient toilets, adequately ventilated and lit'},
      {id:'a2',type:'check',text:'Separate facilities for men and women, or lockable individual rooms'},
      {id:'a3',type:'check',text:'Wash basins with hot and cold (or warm) running water'},
      {id:'a4',type:'check',text:'Soap and a means of drying provided'},
      {id:'a5',type:'check',text:'Showers provided where the work is dirty or involves health risk'},
      {id:'a6',type:'check',text:'Facilities kept clean and in good order, cleaning schedule being followed'},
      {id:'a7',type:'number',text:'Number of toilets available'},
    ]},
    {title:'Rest, changing & drinking water', items:[
      {id:'b1',type:'check',text:'Wholesome drinking water readily accessible and clearly marked'},
      {id:'b2',type:'check',text:'Changing facilities with somewhere to dry and secure clothing'},
      {id:'b3',type:'check',text:'Rest facilities with seating, a means of heating food and boiling water'},
      {id:'b4',type:'check',text:'Rest area protects non-smokers from tobacco smoke'},
      {id:'b5',type:'check',text:'Facilities adequate for the number of people on site'},
      {id:'b6',type:'check',text:'Welfare accessible within a reasonable walking distance of the work face'},
    ]},
    {title:'Notes', items:[
      {id:'c1',type:'textarea',text:'Defects and remedial action'},
      {id:'c2',type:'photo',text:'Photos'},
    ]}
  ]
},
{
  id:'f05', code:'F05', cat:'checklist',
  title:'Contractor RAMS & Competence Review',
  desc:'Before a contractor starts on site',
  sections:[
    {title:'Company', items:[
      {id:'a1',type:'text',text:'Contractor / company name'},
      {id:'a2',type:'text',text:'Package of work'},
      {id:'a3',type:'text',text:'Site supervisor'},
    ]},
    {title:'Documents', items:[
      {id:'b1',type:'check',text:'Risk assessment and method statement received and site-specific'},
      {id:'b2',type:'check',text:'RAMS reviewed against the Construction Phase Plan, no conflicts'},
      {id:'b3',type:'check',text:'COSHH assessments provided for substances being brought on site'},
      {id:'b4',type:'check',text:'Public liability and employers liability insurance current'},
      {id:'b5',type:'date',text:'Insurance expiry date'},
      {id:'b6',type:'check',text:'Health & safety policy provided (5 or more employees)'},
    ]},
    {title:'Competence & resource', items:[
      {id:'c1',type:'check',text:'Training records and cards verified for the operatives attending'},
      {id:'c2',type:'check',text:'Plant tickets and thorough examination certificates provided'},
      {id:'c3',type:'check',text:'Equipment inspection and calibration records current'},
      {id:'c4',type:'check',text:'Supervision arrangements proportionate to the risk'},
      {id:'c5',type:'check',text:'RAMS briefed to the whole gang and signature sheet returned'},
    ]},
    {title:'Decision', items:[
      {id:'d1',type:'select',text:'Outcome',options:['Approved to start','Approved with conditions','Not approved — resubmit']},
      {id:'d2',type:'textarea',text:'Conditions or reasons'},
    ]}
  ]
},
{
  id:'f06', code:'F06', cat:'checklist',
  title:'Site Induction Record',
  desc:'One record per operative',
  // Anything filed in this folder against the project is shown at the top of
  // the form, to be opened and read before the questions are answered.
  packFolder:'Site Induction Pack',
  sections:[
    {title:'Operative', items:[
      {id:'a1',type:'text',text:'Full name'},
      {id:'a2',type:'text',text:'Employer'},
      {id:'a3',type:'text',text:'Trade / role'},
      {id:'a4',type:'text',text:'Card number and expiry'},
      {id:'a5',type:'tel',text:'Emergency contact number'},
    ]},
    {title:'Content covered',
     intro:'Have you read and understood each of these? Mark anything you are not sure about as No \u2014 the induction cannot be signed until it has been gone through with you.',
     items:[
      {id:'b1',type:'confirm',text:'Site rules, hours and PPE requirements'},
      {id:'b2',type:'confirm',text:'Site layout, welfare, access routes and no-go areas'},
      {id:'b3',type:'confirm',text:'Emergency procedures, alarm, assembly point and first aid'},
      {id:'b4',type:'confirm',text:'Key site risks and control measures'},
      {id:'b5',type:'confirm',text:'Accident, incident and near-miss reporting'},
      {id:'b6',type:'confirm',text:'Permit systems and who to report to'},
      {id:'b7',type:'confirm',text:'Occupational health — dust, noise, vibration, manual handling'},
      {id:'b8',type:'confirm',text:'Right to stop work if it is not safe, and how to raise a concern'},
      {id:'bb',type:'confirm',text:'Site induction pack issued and read through'},
      {id:'b9',type:'confirm',text:'Risk assessments and method statements for their own work read and understood'},
      {id:'ba',type:'text',text:'Which RAMS or method statement was briefed',
       guide:'Name or reference the document. A record that says which RAMS the operative was taken through is worth far more than one that only says they saw something.'},
    ]},
    /* Three separate confirmations rather than one. Understanding the site
       induction, understanding the RAMS for your own trade and declaring a
       medical condition are different things, and a single tick covering all
       three is weak evidence if any one of them is ever questioned. */
    {title:'Declaration',
     intro:'Only answer Yes if it is true. Nobody is penalised for saying No \u2014 it just means something needs going through again.',
     items:[
      {id:'c3',type:'confirm',text:'Operative confirms they have read and understood the risk assessments and method statements for their work, and had the chance to ask questions'},
      {id:'c4',type:'confirm',text:'Operative confirms they understood the site induction'},
      {id:'c5',type:'confirm',text:'Any medical condition relevant to this work has been declared'},
      {id:'c2',type:'textarea',text:'Notes'},
    ]}
  ]
},
{
  id:'tb01', code:'TB', cat:'toolbox', titleFrom:'a1',
  title:'Toolbox Talk Record',
  desc:'Topic, who attended and what was raised',
  sections:[
    {title:'The talk', items:[
      {id:'a1',type:'select',text:'Topic',
       options:['Work at height','Manual handling','Slips, trips and falls','Dust and silica',
                'Noise','Hand-arm vibration','COSHH and hazardous substances','Asbestos awareness',
                'PPE','Housekeeping','Electrical safety and 110v','Excavations and buried services',
                'Lifting operations','Plant and pedestrian segregation','Working in confined spaces',
                'Fire prevention and hot works','Emergency procedures and first aid','Permits to work',
                'Occupational health and health surveillance','Mental health and wellbeing',
                'Heat and cold stress','Site security and public protection','Other — state below']},
      {id:'a2',type:'text',text:'Specific subject, or topic if "Other"'},
      {id:'a3',type:'text',text:'Delivered by'},
      {id:'a4',type:'text',text:'Where it was held'},
      {id:'a5',type:'number',text:'Duration (minutes)'},
      {id:'a6',type:'file',text:'Attach your own version of the talk (optional)',
       guide:'If you delivered your own document rather than the prepared talk above, attach it here and it stays with this record. PDF, Word or an image. 3MB maximum.'},
      {id:'talk',type:'talk',text:'Talk notes'},
    ]},
    {title:'What was covered', items:[
      {id:'b1',type:'textarea',text:'Key points covered',
       guide:'What the risk is, who it affects, and what people must actually do differently.'},
      {id:'b2',type:'check',text:'Relevant risk assessment and method statement referred to'},
      {id:'b3',type:'check',text:'Site conditions on the day discussed, not just the generic topic'},
      {id:'b4',type:'check',text:'Everyone given the chance to ask questions and raise concerns'},
      {id:'b5',type:'check',text:'Right to stop unsafe work restated'},
    ]},
    {title:'Who attended', items:[
      {id:'c1',type:'repeat',rowLabel:'Attendee',text:'Add everyone who attended',
       columns:[
         {id:'n',label:'Name',type:'text'},
         {id:'e',label:'Employer',type:'text'},
         {id:'t',label:'Trade',type:'text'},
         {id:'s',label:'Signature',type:'sign'},
       ]},
      {id:'c2',type:'photo',text:'Photograph of the signed attendance sheet',
       guide:'If you have taken signatures on paper, photograph it here and it will be attached to the PDF.'},
    ]},
    {title:'Raised and actions', items:[
      {id:'d1',type:'textarea',text:'Questions, concerns or suggestions raised'},
      {id:'d2',type:'textarea',text:'Actions arising'},
      {id:'d3',type:'text',text:'Action owner'},
      {id:'d4',type:'date',text:'Next talk due'},
    ]},
  ]
},
{
  id:'ac01', code:'AC', cat:'incident', titleFrom:'b5', retired:true,
  title:'Accident / Incident Report',
  desc:'Injuries, near misses and dangerous occurrences',
  sections:[
    {title:'The person involved', items:[
      {id:'a1',type:'text',text:'Full name of injured or involved person'},
      {id:'a2',type:'text',text:'Employer'},
      {id:'a3',type:'text',text:'Trade / role'},
      {id:'a4',type:'select',text:'Status',options:['Employee','Subcontractor','Agency worker','Visitor','Member of the public','Other']},
      {id:'a5',type:'tel',text:'Contact number'},
    ]},
    {title:'What happened', items:[
      {id:'b0',type:'select',text:'Category',options:['Accident','Incident','Near miss'],
       guide:'Accident: someone was injured. Incident: no injury, but damage or a real risk. Near miss: no harm, but there could have been.'},
      {id:'b1',type:'date',text:'Date it happened'},
      {id:'b2',type:'text',text:'Time it happened (24hr)'},
      {id:'b3',type:'text',text:'Exact location on site'},
      {id:'b4',type:'select',text:'Type',options:['Injury','Near miss','Dangerous occurrence','Damage only','Ill health']},
      {id:'b5',type:'select',text:'What kind of event',
       options:['Slip, trip or fall on the level','Fall from height','Struck by moving or falling object','Struck against something fixed','Manual handling','Contact with machinery','Electricity','Hazardous substance','Fire or explosion','Vehicle or plant','Other']},
      {id:'b6',type:'textarea',text:'Describe what happened, in sequence',
       guide:'Facts only. What the person was doing, what went wrong, what the outcome was. Avoid opinion or blame.'},
      {id:'b7',type:'photo',text:'Photographs of the scene'},
    ]},
    {title:'Injury and treatment', items:[
      {id:'c1',type:'text',text:'Part of body affected'},
      {id:'c2',type:'textarea',text:'Nature of the injury'},
      {id:'c3',type:'select',text:'Treatment given',
       options:['None required','First aid on site','Sent to minor injuries / walk-in','Ambulance / A&E','Taken to hospital by others','Own doctor']},
      {id:'c4',type:'text',text:'First aider who attended'},
      {id:'c5',type:'select',text:'Did the person continue working?',options:['Yes, same duties','Yes, light duties','No, went home','No, taken to hospital']},
      {id:'c6',type:'number',text:'Days unable to do normal work (if known)'},
    ]},
    {title:'RIDDOR', items:[
      {id:'d1',type:'check',text:'Assessed against RIDDOR 2013 reporting requirements',
       guide:'Reportable: death, specified injuries, over-7-day incapacitation, injury to a non-worker taken to hospital for treatment, occupational disease, dangerous occurrence.'},
      {id:'d2',type:'select',text:'Is this reportable under RIDDOR?',options:['No','Yes — specified injury','Yes — over 7 day','Yes — non-worker to hospital','Yes — dangerous occurrence','Yes — occupational disease','To be confirmed']},
      {id:'d3',type:'date',text:'Date reported to HSE (if applicable)'},
      {id:'d4',type:'text',text:'HSE reference number'},
      {id:'d5',type:'check',text:'Entered in the accident book (BI 510) where required'},
      {id:'d6',type:'check',text:'Insurer notified where required'},
    ]},
    {title:'Cause and prevention', items:[
      {id:'e1',type:'textarea',text:'Immediate cause'},
      {id:'e2',type:'textarea',text:'Underlying or root cause',
       guide:'Was the risk assessment adequate? Was the method followed? Was supervision, training or equipment a factor?'},
      {id:'e3',type:'risk',text:'Potential severity had it been worse'},
      {id:'e4',type:'textarea',text:'Action taken to prevent recurrence'},
      {id:'e5',type:'text',text:'Action owner'},
      {id:'e6',type:'date',text:'Action to be completed by'},
      {id:'e7',type:'check',text:'Risk assessment and method statement reviewed as a result'},
      {id:'e8',type:'check',text:'Findings shared with the workforce (toolbox talk or briefing)'},
    ]},
    {title:'Witnesses', items:[
      {id:'f1',type:'repeat',rowLabel:'Witness',text:'Add each witness',
       columns:[
         {id:'n',label:'Name',type:'text'},
         {id:'e',label:'Employer',type:'text'},
         {id:'c',label:'Contact',type:'text'},
         {id:'s',label:'What they saw',type:'textarea'},
       ]},
    ]},
  ]
},
/* The Accident form from v61. Its questions and answer lists mirror Part 1 of
   WRM's accident form, so each answer can go straight into its WRM box. An
   item's `wrm` names that box; items without one travel in the PDF only.
   Items marked req must be answered before the form can be signed: these are
   the boxes WRM requires. KEEP: changing a wrm-linked item's answer list, or
   removing one marked req, can stop reports being accepted by WRM. */
{
  id:'ac02', code:'AC', cat:'incident', titleFrom:'a1',
  title:'Accident Report',
  desc:'Someone has been injured',
  sections:[
    {title:'The injured person', items:[
      {id:'a1',type:'text',text:'Name of the injured person',req:true,wrm:'InjuredParty'},
      {id:'a2',type:'text',text:'Job title',wrm:'InjuredPartyTitle'},
      {id:'a3',type:'text',text:'Employer'},
      {id:'a4',type:'select',text:'Employment status',wrm:'InjuredPartyEmploymentStatus',
       options:['Staff member','Contractor','Member of the public']},
      {id:'a5',type:'tel',text:'Contact number',wrm:'InjuredPartyContactNumber'},
      {id:'a6',type:'text',text:'Age (optional)',wrm:'InjuredPartyAge'},
      {id:'a7',type:'text',text:'Shift start time (optional)',wrm:'InjuredPartyShiftStartTime'},
      {id:'a8',type:'text',text:'Shift end time (optional)',wrm:'InjuredPartyShiftEndTime'},
    ]},
    {title:'What happened', items:[
      {id:'b1',type:'date',text:'Date it happened',req:true,wrm:'DateOccurred'},
      {id:'b2',type:'text',text:'Time it happened (24hr)',req:true,wrm:'TimeOccurred'},
      {id:'b3',type:'select',text:'Where did the accident happen?',req:true,wrm:'AccidentLocation',
       options:['At the location the injured party normally works at / attends','Elsewhere in your organisation - Please provide details',"At someone else's premises - Please provide details",'In a public place - Please provide details','At a pop up store - Please provide details','At an external event - Please provide details']},
      {id:'b4',type:'text',text:'Exact location on site',wrm:'AccidentLocationDetails',
       guide:'e.g. Level 2, east stairwell'},
      {id:'b5',type:'select',text:'Cause of the accident',req:true,wrm:'CauseOfTheIncidentId',
       options:['Aggression / Assault','Animal Bite / Sting','Chemical Substance','Contact with a sharp Object','Cutting','Dust / Fibre','Electric Shock','Equipment','Explosion','Exposure to Heat or cold','Fall from Height','Fire / Flame','Hand Tools','Inhalation / ingestion','Kitchen Equipment','Machinery','Medical Condition','Moving and handling','Needlestick','Road Traffic Accident','Slip or trip','Struck Against','Struck by moving / falling object','Other – Please specify']},
      {id:'b6',type:'text',text:'Details of what caused it',wrm:'CauseOfTheIncidentDetails'},
      {id:'b7',type:'textarea',text:'Describe what happened, in order',req:true,wrm:'Details',
       guide:'Facts only. What the person was doing, what went wrong, what the outcome was. Avoid opinion or blame.'},
      {id:'b8',type:'select',text:'Were they working alone?',wrm:'WasInjuredPartyWorkingAlone',options:['Yes','No','N/A']},
      {id:'b9',type:'photo',text:'Photographs of the scene'},
    ]},
    {title:'Injury and treatment', items:[
      {id:'c1',type:'select',text:'Type of injury',wrm:'TypeOfInjuryId',
       options:['Allergic reaction','Amputation','Asphyxiation','Bruising','Burn','Concussion','Crush','Cut / Laceration','Dislocation','Fracture','Graze','Jarring','Loss of consciousness','Loss of sight','Multiple Injuries','Pain / Discomfort','Poisoning','Puncture Wound','Scald','Shock','Strain / Sprain','Swelling','Whiplash','Other – Please specify']},
      {id:'c2',type:'text',text:'Details of the injury',wrm:'TypeOfInjuryDetails'},
      {id:'c3',type:'select',text:'Part of the body injured',wrm:'PartOfTheBodyInjuredId',
       options:['Abdomen','Ankle Right','Ankle Left','Arm Right','Arm Left','Back','Buttocks','Chest','Ear right','Ear left','Elbow Right','Elbow Left','Eye Right','Eye Left','Face (inc Nose and Mouth)','Foot Right – Inc Toes','Foot – Left – Inc Toes','Hand Right – Inc Fingers','Hand Left – Inc Fingers','Head','Hip','Knees Right','Knees Left','Leg Lower Right','Leg Lower Left','Neck','Shoulder Right','Shoulder Left','Thigh Right','Thigh Left','Multiple sites – please specify']},
      {id:'c4',type:'text',text:'Details on the part of the body',wrm:'PartOfTheBodyInjuredDetails'},
      {id:'c5',type:'textarea',text:'Was first aid given? If so, describe it',req:true,wrm:'FirstAidAdministered',
       guide:'Write "None" if no first aid was given.'},
      {id:'c6',type:'text',text:'Who gave first aid?',wrm:'FirstAiderName'},
      {id:'c7',type:'select',text:'Taken from the accident to hospital by ambulance?',wrm:'WasTheInjuredPartyTakenToHospital',options:['Yes','No','Unsure']},
      {id:'c8',type:'select',text:'Treated at hospital? (not counting tests)',wrm:'DidTheInjuredPartyReceiveTreatment',options:['Yes','No','Unsure']},
      {id:'c9',type:'select',text:'Kept in hospital for more than 24 hours?',wrm:'WasTheInjuredPartyKeptInHospital24Hours',options:['Yes','No','Unsure']},
      {id:'c10',type:'select',text:'Will they have time off because of the injury?',req:true,wrm:'WillTheInjuredPartyHaveTimeOff',options:['Yes','No','Unsure']},
      {id:'c11',type:'text',text:'How much time will they be off work?',req:true,wrm:'HowMuchTimeWillTheInjuredPartyHaveOff',
       guide:'e.g. 3 days, Not known yet, or None'},
    ]},
    {title:'Actions and RIDDOR', items:[
      {id:'d1',type:'textarea',text:'What have you done straight away to stop it happening again?',req:true,wrm:'IncidentFurtherActions'},
      {id:'d2',type:'select',text:'Is it reportable under RIDDOR?',req:true,wrm:'UnderRiddor',options:['No','Yes','Not sure']},
      {id:'d3',type:'date',text:'Date reported to HSE (if reported)'},
      {id:'d4',type:'text',text:'HSE reference number'},
      {id:'d5',type:'select',text:'Has the risk assessment been reviewed or updated?',wrm:'HasRelevantActivityRiskAssessmentBeenReviewed',options:['Yes','No','N/A']},
      {id:'d6',type:'select',text:'Have all staff been told about any changes needed?',wrm:'HaveAllStaffBeenMadeAware',options:['Yes','No','N/A']},
      {id:'d7',type:'textarea',text:'Further actions required',wrm:'ActionForClient'},
    ]},
    {title:'Witnesses', items:[
      {id:'f1',type:'repeat',rowLabel:'Witness',text:'Add each witness',wrm:'Witness1Name..Witness3Name',
       columns:[
         {id:'n',label:'Name',type:'text'},
         {id:'c',label:'Contact',type:'text'},
         {id:'s',label:'What they saw',type:'textarea'},
       ]},
    ]},
  ]
},
/* Near misses and incidents: the short version, for when nobody was hurt.
   WRM files these as "Near Miss / Incident" on the same accident form; its
   required injury boxes are sent as None / No when it goes across. */
{
  id:'nm01', code:'NM', cat:'incident', titleFrom:'b7',
  title:'Near Miss / Incident',
  desc:'Nobody hurt: a near miss, or damage or a real risk',
  sections:[
    {title:'What happened', items:[
      {id:'b0',type:'select',text:'Is this a near miss or an incident?',req:true,options:['Near miss','Incident'],
       guide:'Near miss: no harm, but there could have been. Incident: no injury, but damage or a real risk.'},
      {id:'b1',type:'date',text:'Date it happened',req:true,wrm:'DateOccurred'},
      {id:'b2',type:'text',text:'Time it happened (24hr)',req:true,wrm:'TimeOccurred'},
      {id:'b4',type:'text',text:'Where on site?',req:true,wrm:'AccidentLocationDetails',guide:'e.g. Loading bay, gate 2'},
      {id:'b5',type:'select',text:'Cause',req:true,wrm:'CauseOfTheIncidentId',
       options:['Aggression / Assault','Animal Bite / Sting','Chemical Substance','Contact with a sharp Object','Cutting','Dust / Fibre','Electric Shock','Equipment','Explosion','Exposure to Heat or cold','Fall from Height','Fire / Flame','Hand Tools','Inhalation / ingestion','Kitchen Equipment','Machinery','Medical Condition','Moving and handling','Needlestick','Road Traffic Accident','Slip or trip','Struck Against','Struck by moving / falling object','Other – Please specify']},
      {id:'b7',type:'textarea',text:'What happened?',req:true,wrm:'Details'},
      {id:'b9',type:'photo',text:'Photos'},
    ]},
    {title:'Who and what next', items:[
      {id:'a1',type:'text',text:'Person involved (if anyone)',wrm:'InjuredParty',guide:'Leave blank if nobody was directly involved.'},
      {id:'a4',type:'select',text:'Their employment status',wrm:'InjuredPartyEmploymentStatus',options:['Staff member','Contractor','Member of the public']},
      {id:'d1',type:'textarea',text:'What was done straight away?',req:true,wrm:'IncidentFurtherActions'},
    ]},
  ]
}
,
{
  id:'ra01', code:'RA', cat:'ra', orient:'landscape', reviewLog:true,
  signLabel:'Assessment provided by', titleFrom:'a1',
  title:'Risk Assessment',
  desc:'Activity based, with initial and residual scoring',
  sections:[
    {title:'Assessment', items:[
      {id:'a1',type:'text',text:'Works or project this assessment covers'},
      {id:'a2',type:'text',text:'Location'},
      {id:'a8',type:'textarea',text:'Scope of the works being assessed'},
    ]},
    {title:'Hazards and controls', items:[
      {id:'a9',type:'activity',text:'Load a standard activity'},
      {id:'a4',type:'repeat',rowLabel:'Row',layout:'ra',text:'Assessment table',
       columns:[
         {id:'a',label:'Activity',type:'text'},
         {id:'h',label:'Hazard',type:'text'},
         {id:'e',label:'Effects of hazard',type:'text'},
         {id:'p',label:'Persons affected',type:'text'},
         {id:'ri',label:'Initial risk',type:'risk'},
         {id:'c',label:'Control measures',type:'textarea'},
         {id:'rr',label:'Residual risk',type:'risk'},
         {id:'ac',label:'Action / comments',type:'textarea'},
       ]},
    ]},
    {title:'Assessment details', items:[
      {id:'a5',type:'check',text:'Assessment briefed to everyone carrying out the work'},
      {id:'a3',type:'text',text:'Risk assessment provided by'},
      {id:'a6',type:'date',text:'Review date'},
      {id:'a10',type:'textarea',text:'Notes'},
      {id:'a7',type:'photo',text:'Photographs'},
    ]}
  ]
},
{
  id:'ms01', code:'MS', cat:'ra', orient:'portrait', titleFrom:'a1',
  title:'Construction Method Statement',
  desc:'Safe system of work for a specific task',
  sections:[
    {title:'The works', items:[
      {id:'a1',type:'text',text:'Task or activity covered by this method statement'},
      {id:'a2',type:'text',text:'Precise location on site'},
      {id:'a3',type:'text',text:'Contractor carrying out the work'},
      {id:'a4',type:'text',text:'Person in charge on site'},
      {id:'a5',type:'tel',text:'Contact number for the person in charge'},
      {id:'a6',type:'date',text:'Planned start date'},
      {id:'a7',type:'text',text:'Expected duration'},
      {id:'a8',type:'text',text:'Working hours and any out-of-hours agreement'},
      {id:'a9',type:'text',text:'Revision number and date'},
    ]},
    {title:'Scope of works', items:[
      {id:'b0',type:'method',text:'Load a standard method statement'},
      {id:'b1',type:'textarea',text:'Describe the work in full',
       guide:'What is being built, altered, installed or removed, and to what extent. Anyone reading this should be able to picture the job without seeing the drawings.'},
      {id:'b2',type:'textarea',text:'What this method statement does NOT cover',
       guide:'Be explicit about the boundaries. Adjacent packages, follow-on trades, anything needing a separate method statement.'},
      {id:'b3',type:'text',text:'Drawings, specifications or designs referred to'},
      {id:'b4',type:'check',text:'Associated risk assessment completed and attached'},
      {id:'b5',type:'file',text:'Attach the risk assessment or supporting document (optional)'},
    ]},
    {title:'Sequence of operations', items:[
      {id:'c1',type:'repeat',rowLabel:'Step',text:'Set out the job step by step, in the order it will be done',
       columns:[
         {id:'s',label:'Step',type:'text'},
         {id:'d',label:'What happens, and how',type:'textarea'},
         {id:'h',label:'Key hazards',type:'text'},
         {id:'c',label:'Controls',type:'textarea'},
         {id:'w',label:'Who',type:'text'},
       ]},
      {id:'c2',type:'check',text:'Sequence agreed with the principal contractor and fits the programme'},
      {id:'c3',type:'textarea',text:'Hold points — work that must stop for inspection or sign-off before continuing'},
    ]},
    {title:'People and competence', items:[
      {id:'d1',type:'number',text:'Number of operatives on this activity'},
      {id:'d2',type:'textarea',text:'Trades, roles and who reports to whom'},
      {id:'d3',type:'textarea',text:'Training, cards, tickets and certification required',
       guide:'List what each role must hold — CSCS, CPCS, IPAF, PASMA, abrasive wheels, first aid, appointed person.'},
      {id:'d4',type:'check',text:'Competence of every operative verified before starting'},
      {id:'d5',type:'check',text:'Supervision arrangements proportionate to the risk and stated above'},
      {id:'d6',type:'check',text:'All operatives will be briefed on this method statement and sign the briefing record'},
    ]},
    {title:'Plant, equipment and temporary works', items:[
      {id:'e1',type:'repeat',rowLabel:'Item',text:'Plant and equipment to be used',
       columns:[
         {id:'p',label:'Plant or equipment',type:'text'},
         {id:'r',label:'Certification / inspection required',type:'text'},
         {id:'o',label:'Operator competence',type:'text'},
       ]},
      {id:'e2',type:'check',text:'All plant in current test, with certificates available on site'},
      {id:'e3',type:'check',text:'Pre-use checks to be recorded daily'},
      {id:'e4',type:'select',text:'Does the work involve temporary works?',
       options:['No','Yes — design and sign-off in place','Yes — design still required']},
      {id:'e5',type:'text',text:'Temporary works co-ordinator (if applicable)'},
      {id:'e6',type:'check',text:'Lifting operations planned, with a lift plan where required'},
    ]},
    {title:'Materials and substances', items:[
      {id:'f1',type:'textarea',text:'Materials being used, and how they will be delivered, stored and moved'},
      {id:'f2',type:'textarea',text:'Hazardous substances and their controls',
       guide:'Anything requiring a COSHH assessment: cement, resins, solvents, adhesives, fuels, silica-producing work.'},
      {id:'f3',type:'check',text:'COSHH assessments completed and available on site'},
      {id:'f4',type:'check',text:'Manual handling assessed, mechanical aids provided where needed'},
    ]},
    {title:'Access, protection and site controls', items:[
      {id:'g1',type:'textarea',text:'How people and materials will get to and from the work area'},
      {id:'g2',type:'textarea',text:'Protection of others — site workers, other trades, the public and occupied areas'},
      {id:'g3',type:'check',text:'Exclusion zones, barriers and signage arranged'},
      {id:'g4',type:'check',text:'Work at height controls in place, or not applicable'},
      {id:'g5',type:'check',text:'Services identified, isolated or protected before work starts'},
      {id:'g6',type:'select',text:'Permits required',
       options:['None','Hot works','Confined space','Excavation / services','Roof work','Live electrical','More than one — list below']},
      {id:'g7',type:'text',text:'Permit detail, if any'},
      {id:'g8',type:'textarea',text:'PPE required for this task, beyond site minimum'},
    ]},
    {title:'Environment and waste', items:[
      {id:'h1',type:'textarea',text:'Environmental controls — dust, noise, vibration, spills, watercourses, wildlife'},
      {id:'h2',type:'text',text:'How waste from this activity will be segregated and removed'},
      {id:'h3',type:'check',text:'Neighbours or occupiers notified where the work will affect them'},
    ]},
    {title:'Emergency arrangements', items:[
      {id:'i1',type:'textarea',text:'What to do if something goes wrong during this task',
       guide:'Task-specific, not the generic site plan. Rescue from height, spill response, breaking into a service, sudden collapse.'},
      {id:'i2',type:'check',text:'Rescue plan in place where work at height or confined space is involved'},
      {id:'i3',type:'text',text:'First aider covering this activity'},
      {id:'i4',type:'text',text:'Nearest A&E hospital'},
      {id:'i5',type:'check',text:'Everyone briefed on the alarm, escape route and assembly point'},
    ]},
    {title:'Review and approval', items:[
      {id:'j1',type:'textarea',text:'Anything that would require this method statement to be stopped and revised',
       guide:'Change in ground conditions, weather, design change, unexpected services or asbestos, different plant.'},
      {id:'j2',type:'check',text:'Method statement reviewed against the construction phase plan'},
      {id:'j3',type:'text',text:'Prepared by'},
      {id:'j4',type:'text',text:'Reviewed and approved by'},
      {id:'j5',type:'date',text:'Review date'},
      {id:'j6',type:'photo',text:'Supporting photographs or sketches'},
    ]},
    {title:'Briefing record', items:[
      {id:'k1',type:'repeat',rowLabel:'Operative',text:'Everyone briefed on this method statement',
       columns:[
         {id:'n',label:'Name',type:'text'},
         {id:'e',label:'Employer',type:'text'},
         {id:'t',label:'Trade',type:'text'},
         {id:'s',label:'Signature',type:'sign'},
       ]},
      {id:'k2',type:'check',text:'Everyone above confirmed they understood the method and can raise concerns'},
    ]},
  ]
},
{
  id:'hz01', code:'HZ', cat:'hazard', titleFrom:'a1', retired:true,
  title:'Report a Hazard',
  desc:'Quick capture — takes about a minute',
  sections:[
    {title:'What and where', items:[
      {id:'a1',type:'text',text:'Exact location'},
      {id:'a2',type:'textarea',text:'What is the hazard?'},
      {id:'a3',type:'photo',text:'Photo of the hazard'},
      {id:'a4',type:'risk',text:'Rate the risk'},
    ]},
    {title:'Response', items:[
      {id:'b1',type:'select',text:'Immediate action taken',
       options:['Made safe on the spot','Area barriered off','Work stopped','Reported only — no action possible']},
      {id:'b2',type:'textarea',text:'Describe the action taken'},
      {id:'b3',type:'select',text:'Urgency',options:['Attend now','Within 24 hours','This week','Monitor']},
      {id:'b4',type:'text',text:'Passed to (name)'},
      {id:'b5',type:'check',text:'Site supervisor informed'},
    ]}
  ]
},
/* The quick capture used from the "Report a hazard" tile since v59: photo
   first, then what, where and whether anything was done. It keeps hz01's
   answer ids so reports and the spreadsheet read both. A "No" stays open
   until a manager closes it (hazard_closures). */
{
  id:'hz02', code:'HZ', cat:'hazard', titleFrom:'a2',
  title:'Hazard',
  desc:'Spotted on site: photo, what it is, where, and whether anything was done',
  sections:[
    {title:'The hazard', items:[
      {id:'a3',type:'photo',text:'Photo of the hazard'},
      {id:'a2',type:'text',text:'Title: what is it?'},
      {id:'a1',type:'text',text:'Area located'},
      {id:'b1',type:'select',text:'Was anything done about it?',
       options:['Yes, made safe','Yes, fenced off or work stopped','No, still needs sorting']},
      {id:'b2',type:'textarea',text:'What was done'},
    ]}
  ]
}
];
