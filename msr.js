/* Fairfax County Criminal Justice Academy — Medical Status Report. */
(function () {
  "use strict";
  var D = {
  "sections": [
    {
      "title": "Section 1 — Employee / Recruit & Incident Info",
      "fields": [
        {
          "key": "claim",
          "label": "Claim Number",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "name",
          "label": "Full Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "employeeId",
          "label": "Employee ID / EIN",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "occupation",
          "label": "Occupation",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "agency",
          "label": "Agency / Division",
          "type": "text",
          "wide": false,
          "placeholder": "e.g., Fairfax County Sheriff's Office / CJA",
          "options": []
        },
        {
          "key": "session",
          "label": "Session / Squad",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "supervisor",
          "label": "Supervisor Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "incidentDate",
          "label": "Date of Injury / Illness",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "employeeDate",
          "label": "Today's Date (Employee)",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "injuryType",
          "label": "Injury Type",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Work-Related",
            "Off-Duty"
          ]
        },
        {
          "key": "missedWork",
          "label": "Missed days from work due to this incident?",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No"
          ]
        },
        {
          "key": "missedDays",
          "label": "How many days missed?",
          "type": "number",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "complaint",
          "label": "Complaint",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 2 — Physician's Initial Report / Visit Update",
      "fields": [
        {
          "key": "physician",
          "label": "Treating Physician Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "facility",
          "label": "Clinic / Facility",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "physicianPhone",
          "label": "Physician / Facility Phone",
          "type": "tel",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "examDate",
          "label": "Date of Examination",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "visitType",
          "label": "Visit Type",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Initial Evaluation",
            "Follow-Up",
            "Return to Full Duty"
          ]
        },
        {
          "key": "workRelated",
          "label": "Confirms Absence / Restriction Is Due to Work-Related Injury",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No",
            "N/A"
          ]
        },
        {
          "key": "diagnosis",
          "label": "Diagnosis",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "treatment",
          "label": "Treatment (include medications, physical therapy, surgery)",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "referred",
          "label": "Referred To",
          "type": "text",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 3 — Duty Status Determination",
      "fields": [
        {
          "key": "duty",
          "label": "Duty Status",
          "type": "radio",
          "wide": true,
          "placeholder": "",
          "options": [
            "Full Duty — No Restrictions",
            "Temporary Medically Restricted / Light Duty",
            "Injury Leave / Off Duty (Totally Disabled for Work)"
          ]
        },
        {
          "key": "fullStart",
          "label": "Full Duty Effective Timing",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Immediately",
            "On a specified date"
          ]
        },
        {
          "key": "fullDate",
          "label": "Full Duty Effective Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "restrictedStart",
          "label": "Restricted / Light Duty Start Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "restrictedEnd",
          "label": "Restricted / Light Duty End Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "leaveStart",
          "label": "Injury Leave Start Date & Time",
          "type": "datetime-local",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "leaveEnd",
          "label": "Injury Leave End Date & Time",
          "type": "datetime-local",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "recovery",
          "label": "Anticipated Recovery Period",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 4 — Detailed Functional & Training Restrictions",
      "fields": [
        {
          "key": "lifting",
          "label": "Lifting Limit (lbs.)",
          "type": "number",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "liftingDuration",
          "label": "Lifting Restriction Duration / Frequency",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "walking",
          "label": "Walking",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "standing",
          "label": "Standing",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "sitting",
          "label": "Sitting",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "driving",
          "label": "Driving",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "medication",
          "label": "Medication prevents employee from operating machinery / vehicle",
          "type": "check",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "sedentary",
          "label": "Sedentary / office work only",
          "type": "check",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "otherRestrictions",
          "label": "Other Restrictions (bending, etc.)",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        },
        {
          "key": "pt",
          "label": "Academy PT",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "ct",
          "label": "Control Tactics",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "firearms",
          "label": "Firearms",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "notes",
          "label": "Physician Notes / Limitations",
          "type": "textarea",
          "wide": true,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 5 — Expected Return & Follow-Up",
      "fields": [
        {
          "key": "returnDate",
          "label": "Expected Date of Return to Full Duty",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "nextDate",
          "label": "Next Scheduled Appointment Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "nextTime",
          "label": "Next Scheduled Appointment Time",
          "type": "time",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "psohc",
          "label": "PSOHC Clearance Required",
          "type": "select",
          "wide": false,
          "placeholder": "",
          "options": [
            "Yes",
            "No"
          ]
        },
        {
          "key": "psohcDate",
          "label": "PSOHC Clearance Date (if applicable)",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    },
    {
      "title": "Section 6 — Signatures & Routing",
      "fields": [
        {
          "key": "supervisorReceipt",
          "label": "Supervisor Receipt Name",
          "type": "text",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "supervisorDate",
          "label": "Supervisor Receipt Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        },
        {
          "key": "hrDate",
          "label": "HR Branch / Risk Management Routing Date",
          "type": "date",
          "wide": false,
          "placeholder": "",
          "options": []
        }
      ]
    }
  ],
  "policy": [
    "Report a work-related injury or illness to your immediate supervisor without delay. If that supervisor is unavailable, notify the next supervisor in your chain of command. The supervisor completing the Employer's Accident Report provides the Medical Status Report when applicable.",
    "Give the MSR to the physician before treatment. For work-related injuries, use a facility or physician approved by the Risk Management Division (the Workers' Compensation Authorized Physicians' Panel). The physician completes the initial report, and a new MSR is required for each visit.",
    "Return the completed form to your supervisor within 48 hours of treatment. If you are on Injury Leave and cannot present it in person, send it electronically to your supervisor or the Human Resources Branch.",
    "Injury Leave requires a physician-signed MSR documenting the injury, the date and time leave became necessary, the Injury Leave date(s), and the estimated date of return to full duty. For an employee already on restricted duty, the MSR must confirm that the absence is due to the work-related injury or illness.",
    "Restricted duty requires detailed restrictions (lifting, walking, standing, sitting, etc.), an expected full-duty return date, and the physician's signature and telephone number. This applies to work-related and non-work-related injuries. For non-work-related injuries, the cause of the restrictions does not need to be identified for restricted-duty approval.",
    "Record the next appointment. If it is not clearly indicated, you are responsible for providing medical status updates to your supervisor.",
    "On restricted duty, physical fitness training requires written approval from the treating physician stating the type, frequency, and duration. Continue other training only if it does not conflict with your medical restrictions.",
    "Before returning to full duty, present a doctor's certificate clearing you for full duty and promptly notify your supervisor. The agency may also use the Public Safety Occupational Health Center (PSOHC) to determine fitness for duty."
  ],
  "source": "This printable form is based on a publicly available copy of the Fairfax County Government Medical Status Report (Revised 1/14), with additional fields from FCSO SOP 051 and SOP 051a. If your supervisor provides a newer county version, an Admin can attach it to this tab using Upload Sheet (PDF / Image) so it is available offline.",
  "rec": "All Fairfax County agencies offer temporary modified duty for recovering employees. The goal is to ensure a timely return to productive employment as soon as medically appropriate. By working with the employee's individualized medical treatment plan, most injured workers are able to return to their pre-injury status by gradually phasing back into their regular duty job tasks.",
  "sop51": "https://www.fairfaxcounty.gov/sheriff/sites/sheriff/files/assets/documents/sop%20051%20employee%20injury%20illness.pdf",
  "sop51a": "https://www.fairfaxcounty.gov/sheriff/sites/sheriff/files/assets/documents/sop%20051a%20restricted%20duty.pdf"
};
  var KEY = "fccja-msr-medical-status-v1";
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  var state = {};
  try { var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); if (saved && typeof saved === "object" && !Array.isArray(saved)) state = saved; } catch (e) { state = {}; }
  function val(k) { return typeof state[k] === "string" ? state[k] : ""; }
  function status(t) { var e = document.getElementById("msrStatus"); if (e) e.textContent = t; }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); status("Saved on this device. Medical entries are not included in shared update bundles."); }
    catch (e) { status("Unable to save on this device. Print or save the form as a PDF before leaving this page."); }
  }
  function control(f) {
    var id = "msr-" + f.key, v = val(f.key), base = ' id="' + id + '" data-msr="' + f.key + '"';
    if (f.type === "radio") {
      return '<fieldset class="msr-options msr-wide"><legend>' + esc(f.label) + '</legend>' + f.options.map(function (o, i) {
        return '<label class="msr-choice"><input type="radio" name="msr-duty" id="' + id + "-" + i + '" data-msr="' + f.key + '" value="' + esc(o) + '"' + (v === o ? " checked" : "") + '><span>' + esc(o) + "</span></label>";
      }).join("") + "</fieldset>";
    }
    if (f.type === "check") return '<label class="msr-field msr-choice" for="' + id + '"><input type="checkbox"' + base + (v === "Yes" ? " checked" : "") + '><span>' + esc(f.label) + "</span></label>";
    var c;
    if (f.type === "select") c = '<select' + base + '><option value="">Select…</option>' + f.options.map(function (o) { return '<option value="' + esc(o) + '"' + (v === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
    else if (f.type === "textarea") c = '<textarea' + base + ' rows="2" maxlength="300">' + esc(v) + "</textarea>";
    else c = '<input type="' + f.type + '"' + base + ' value="' + esc(v) + '" maxlength="120"' + (f.type === "number" ? ' min="0" step="any"' : "") + (f.placeholder ? ' placeholder="' + esc(f.placeholder) + '"' : "") + ">";
    return '<label class="msr-field' + (f.wide ? " msr-wide" : "") + '" for="' + id + '"><span>' + esc(f.label) + "</span>" + c + "</label>";
  }
  function actions() {
    return '<div class="btn-row msr-actions"><button type="button" class="btn gold" data-msr-action="print">Print / Save MSR PDF</button><button type="button" class="btn secondary" data-msr-action="clear">Clear Form</button></div>';
  }
  function render() {
    return '<div class="msr"><div class="msr-head"><div class="msr-agency">Fairfax County Government</div><h2>MSR — Medical Status Report</h2><p><strong>Give to physician prior to treatment. Return completed form to your supervisor within 48 hours of treatment.</strong></p></div>' +
      '<section class="msr-guide" id="msrGuide"><details open><summary>Policy &amp; Filing Guide</summary><ol>' + D.policy.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + '</ol><p class="msr-sources">Sources: <a href="' + D.sop51 + '" target="_blank" rel="noopener">FCSO SOP 051 — Employee Injury/Illness</a> · <a href="' + D.sop51a + '" target="_blank" rel="noopener">FCSO SOP 051a — Restricted Duty</a></p></details></section>' +
      '<div class="msr-note">' + esc(D.source) + ' <div class="msr-original"><strong>County Medical Status Report — original one-page layout</strong><div class="btn-row"><a class="btn secondary small" href="./handbook/Fairfax_County_Medical_Status_Report.pdf" target="_blank" rel="noopener">Open Blank County MSR</a><a class="btn secondary small" href="./handbook/Fairfax_County_Medical_Status_Report.pdf" download>Download Blank County MSR PDF</a></div></div> ' + '</div>' +
      '<div id="msrForm"><p id="msrStatus" role="status" class="msr-status">Entries are saved automatically on this device only. Medical entries are not included in shared update bundles.</p>' + actions() +
      D.sections.map(function (s, i) {
        return '<section class="msr-section"><h3>' + esc(s.title) + '</h3><p class="msr-sub">' +
          (i === 0 ? "To be completed by employee." : i < 5 ? "To be completed by the treating physician." : "Physician signs the printed report. Supervisor and agency complete the routing record.") + "</p>" +
          (i === 2 ? '<p class="msr-recommendation"><strong>Medical recommendations / return to work status:</strong> ' + esc(D.rec) + "</p>" : "") +
          '<div class="msr-grid">' + s.fields.map(control).join("") + "</div>" +
          (i === 5 ? '<div class="msr-signature"><div>Attending Physician Signature</div><div>Date</div><div>Send original completed report to: Risk Management</div></div>' : "") + "</section>";
      }).join("") + actions() + "</div></div>";
  }
  function display(f) {
    var v = val(f.key);
    if (!v) return "";
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(v);
    if (m && (f.type === "date" || f.type === "datetime-local")) {
      return m[2] + "/" + m[3] + "/" + m[1] + (m[4] ? " " + displayTime(m[4] + ":" + m[5]) : "");
    }
    if (f.type === "time") return displayTime(v);
    return v;
  }
  function displayTime(v) {
    var p = v.split(":"), h = Number(p[0]);
    if (!isFinite(h)) return v;
    return (h % 12 || 12) + ":" + p[1] + " " + (h >= 12 ? "PM" : "AM");
  }
  function printHtml() {
    function cell(f) {
      var v = display(f);
      if (f.type === "check") return '<div class="p-field"><div class="p-check"><span class="box">' + (v === "Yes" ? "&#10003;" : "") + "</span> " + esc(f.label) + "</div></div>";
      if (f.type === "radio") return '<div class="p-field wide p-duty">' + f.options.map(function (o) { return '<span><span class="box">' + (v === o ? "&#10003;" : "") + "</span> " + esc(o) + "</span>"; }).join("") + "</div>";
      return '<div class="p-field' + (f.wide ? " wide" : "") + '"><span class="p-label">' + esc(f.label) + '</span><div class="p-value' + (f.type === "textarea" ? " multi" : "") + '">' + esc(v) + "</div></div>";
    }
    return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Fairfax County Medical Status Report</title><style>' +
      '@page{size:Letter portrait;margin:.35in}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#111}body{font-family:Arial,Helvetica,sans-serif;font-size:10px;line-height:1.2}#msrPrintPage{width:100%}header{text-align:center;border-bottom:2px solid #111;padding-bottom:5px;margin-bottom:5px}h1{font:700 18px/1.15 "Times New Roman",serif;margin:2px 0 4px;letter-spacing:.2px}.agency{font:700 16px/1.15 "Times New Roman",serif}.instructions{font-weight:700;font-size:10px}section{margin:0 0 6px;break-inside:avoid}h2{font-size:10px;line-height:1.3;margin:0 0 3px;padding:2px 5px;background:#e8edf3;border-top:1px solid #333;border-bottom:1px solid #333;text-transform:uppercase}p{margin:2px 0 3px;font-size:8.7px;line-height:1.2}.p-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px 10px}.p-field{min-width:0}.wide{grid-column:1/-1}.p-label{display:block;font-size:8.5px;font-weight:700;color:#222}.p-value{min-height:15px;border-bottom:1px solid #777;padding:1px 1px;white-space:pre-wrap;overflow-wrap:anywhere;font-size:10px}.p-check{padding-top:9px;font-size:9px}}.box{display:inline-flex;align-items:center;justify-content:center;width:9px;height:9px;border:1px solid #111;vertical-align:middle;font-size:9px;line-height:9px;margin-right:2px}.p-duty{display:flex;justify-content:space-between;flex-wrap:wrap;gap:3px;padding:1px 0}.sig{display:grid;grid-template-columns:2fr 1fr;gap:14px;margin-top:9px}.sig div{border-bottom:1px solid #111;height:23px;font-size:8px}.route{display:flex;justify-content:space-between;margin-top:5px;font-size:8px}.route strong{font-size:8.5px}' +
      '</style></head><body><div id="msrPrintPage"><header><div class="agency">FAIRFAX COUNTY GOVERNMENT</div><h1>MEDICAL STATUS REPORT (MSR)</h1><div class="instructions">Give to physician prior to treatment. Return completed form to your supervisor within 48 hours of treatment.</div></header>' +
      D.sections.map(function (s, i) {
        return "<section><h2>" + esc(s.title) + (i === 0 ? " — To be completed by employee" : i === 1 ? " — To be completed by physician" : "") + "</h2>" +
          (i === 2 ? "<p>" + esc(D.rec) + "</p>" : "") +
          '<div class="p-grid">' + s.fields.map(cell).join("") + "</div>" +
          (i === 5 ? '<div class="sig"><div>Attending Physician Signature</div><div>Date</div></div>' : "") +
          "</section>";
      }).join("") +
      '<div class="route"><span>Based on Fairfax County MSR (Revised 1/14) and FCSO SOP 051 / 051a.</span><strong>Send Original to: Risk Management</strong></div></div></body></html>';
  }
  function print() {
    var old = document.getElementById("msrPrintFrame");
    if (old) old.remove();
    var frame = document.createElement("iframe");
    frame.id = "msrPrintFrame";
    frame.title = "Medical Status Report print preview";
    frame.setAttribute("aria-hidden", "true");
    frame.style.cssText = "position:fixed;left:-10000px;top:0;width:780px;height:1000px;border:0;";
    document.body.appendChild(frame);
    var doc = frame.contentDocument;
    doc.open(); doc.write(printHtml()); doc.close();
    var page = doc.getElementById("msrPrintPage");
    // Letter portrait with 0.35-inch margins: 7.8 x 10.3 inches at 96 CSS px/in.
    page.style.width = "7.8in";
    var available = 10.1 * 96;
    var height = page.getBoundingClientRect().height;
    if (height > available) page.style.zoom = String(available / height);
    var win = frame.contentWindow;
    setTimeout(function () {
      try { win.focus(); win.print(); }
      catch (e) { frame.remove(); status("Printing could not be opened. Try again from your browser."); }
    }, 100);
  }
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.hasAttribute("data-msr")) return;
    var k = t.getAttribute("data-msr");
    state[k] = t.type === "checkbox" ? (t.checked ? "Yes" : "") : t.value;
    save();
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (!t || !t.getAttribute || !t.hasAttribute("data-msr")) return;
    state[t.getAttribute("data-msr")] = t.type === "checkbox" ? (t.checked ? "Yes" : "") : t.value;
    save();
  });
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-msr-action]") : null;
    if (!t) return;
    var a = t.getAttribute("data-msr-action");
    if (a === "print") print();
    if (a === "clear") {
      if (!window.confirm("Clear all entries from this Medical Status Report on this device? Attached files will remain.")) return;
      try { localStorage.removeItem(KEY); }
      catch (err) { status("Unable to clear the saved form on this device."); return; }
      state = {};
      var form = document.getElementById("msrForm");
      if (form) form.querySelectorAll("[data-msr]").forEach(function (el) {
        if (el.type === "checkbox" || el.type === "radio") el.checked = false;
        else el.value = "";
      });
      status("Form cleared. Attached files were kept.");
    }
  });
  window.AcademyMSR = { render: render };
})();
