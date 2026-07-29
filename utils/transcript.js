import * as caseQueries from '../database/queries/cases.js';
import * as evidenceQueries from '../database/queries/evidence.js';
import * as noteQueries from '../database/queries/notes.js';
import * as timelineQueries from '../database/queries/timeline.js';
import { formatDate } from './helpers.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const transcriptsDir = path.join(__dirname, '../transcripts');

// Ensure transcripts directory exists
if (!fs.existsSync(transcriptsDir)) {
  fs.mkdirSync(transcriptsDir, { recursive: true });
}

/**
 * Generate HTML transcript for a case
 * @param {number} caseId - Case internal ID
 * @returns {string} - Path to generated transcript file
 */
export function generateTranscript(caseId) {
  try {
    const caseData = caseQueries.getCaseById(caseId);
    if (!caseData) {
      throw new Error('Case not found');
    }

    const evidence = evidenceQueries.getEvidenceByCase(caseId);
    const notes = noteQueries.getNotesByCase(caseId);
    const timeline = timelineQueries.getTimelineByCase(caseId);

    const html = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Case #${caseData.case_number} Transcript</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            max-width: 1200px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }
        .container {
            background-color: white;
            padding: 30px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        }
        h1 {
            color: #333;
            border-bottom: 2px solid #3498db;
            padding-bottom: 10px;
        }
        h2 {
            color: #555;
            margin-top: 30px;
            border-bottom: 1px solid #ddd;
            padding-bottom: 5px;
        }
        .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 15px;
            margin: 20px 0;
        }
        .info-item {
            background-color: #f9f9f9;
            padding: 10px;
            border-radius: 4px;
        }
        .info-label {
            font-weight: bold;
            color: #666;
        }
        .info-value {
            color: #333;
        }
        .section {
            margin: 30px 0;
        }
        .timeline-item {
            border-left: 3px solid #3498db;
            padding-left: 15px;
            margin: 15px 0;
        }
        .timeline-action {
            font-weight: bold;
            color: #3498db;
        }
        .timeline-details {
            color: #666;
            font-size: 0.9em;
        }
        .evidence-item {
            background-color: #f9f9f9;
            padding: 15px;
            margin: 10px 0;
            border-radius: 4px;
            border-left: 4px solid #f1c40f;
        }
        .note-item {
            background-color: #f0f0f0;
            padding: 15px;
            margin: 10px 0;
            border-radius: 4px;
            border-left: 4px solid #9b59b6;
        }
        .summary {
            background-color: #e8f5e9;
            padding: 20px;
            border-radius: 4px;
            border-left: 4px solid #27ae60;
        }
        .status-open { color: #3498db; font-weight: bold; }
        .status-closed { color: #27ae60; font-weight: bold; }
        .status-investigation { color: #9b59b6; font-weight: bold; }
        .status-awaiting { color: #f39c12; font-weight: bold; }
        .status-delayed { color: #e67e22; font-weight: bold; }
    </style>
</head>
<body>
    <div class="container">
        <h1>Case #${caseData.case_number} Transcript</h1>
        
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Subject Username</div>
                <div class="info-value">${caseData.subject_username}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Subject User ID</div>
                <div class="info-value">${caseData.subject_user_id}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Reporter</div>
                <div class="info-value">${caseData.reporter}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Evidence Type</div>
                <div class="info-value">${caseData.evidence_type}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Severity</div>
                <div class="info-value">${caseData.severity}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Status</div>
                <div class="info-value status-${caseData.status.toLowerCase().replace(' ', '-')}">${caseData.status}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Created</div>
                <div class="info-value">${formatDate(caseData.created_at)}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Closed</div>
                <div class="info-value">${caseData.closed_at ? formatDate(caseData.closed_at) : 'N/A'}</div>
            </div>
        </div>

        ${caseData.investigator_id ? `
        <div class="info-item">
            <div class="info-label">Assigned Investigator</div>
            <div class="info-value">${caseData.investigator_id}</div>
        </div>
        ` : ''}

        <div class="section">
            <h2>Timeline</h2>
            ${timeline.map(item => `
                <div class="timeline-item">
                    <div class="timeline-action">${item.action_type.replace(/_/g, ' ').toUpperCase()}</div>
                    <div class="timeline-details">
                        ${item.action_details || ''}<br>
                        By: ${item.performed_by} | ${formatDate(item.timestamp)}
                    </div>
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>Evidence (${evidence.length})</h2>
            ${evidence.map(ev => `
                <div class="evidence-item">
                    <strong>Evidence #${ev.evidence_number} - ${ev.evidence_type}</strong><br>
                    Submitted by: ${ev.submitted_by} | ${formatDate(ev.timestamp)}<br>
                    ${ev.evidence_content ? `Content: ${ev.evidence_content}<br>` : ''}
                    ${ev.attachment_url ? `Attachment: <a href="${ev.attachment_url}">${ev.attachment_url}</a><br>` : ''}
                    ${ev.notes ? `Notes: ${ev.notes}` : ''}
                </div>
            `).join('')}
        </div>

        <div class="section">
            <h2>Investigator Notes (${notes.length})</h2>
            ${notes.map(note => `
                <div class="note-item">
                    <strong>Note by ${note.added_by}</strong> | ${formatDate(note.timestamp)}<br>
                    ${note.note_content}
                </div>
            `).join('')}
        </div>

        ${caseData.summary ? `
        <div class="section">
            <h2>Summary</h2>
            <div class="summary">
                ${caseData.summary}
            </div>
        </div>
        ` : ''}

        <div style="margin-top: 40px; text-align: center; color: #999; font-size: 0.8em;">
            Generated on ${new Date().toISOString()} | Case #${caseData.case_number}
        </div>
    </div>
</body>
</html>
    `;

    const filename = `case-${caseData.case_number}-${caseData.guild_id}-${Date.now()}.html`;
    const filepath = path.join(transcriptsDir, filename);
    
    fs.writeFileSync(filepath, html);
    
    return filepath;
  } catch (err) {
    console.error('Failed to generate transcript:', err);
    throw err;
  }
}
