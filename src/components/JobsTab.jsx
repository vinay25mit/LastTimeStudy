import { BriefcaseBusiness } from "lucide-react";

export function JobsTab({ jobQuery, jobs, searchJobs, setJobQuery }) {
  return (
    <section className="feed-panel tab-panel">
      <div className="section-title">
        <BriefcaseBusiness size={19} />
        <h2>Government job board</h2>
      </div>
      <form className="job-search" onSubmit={searchJobs}>
        <input placeholder="Search SSC, railway, BPSC..." value={jobQuery} onChange={(event) => setJobQuery(event.target.value)} />
        <button>Search</button>
      </form>
      <div className="job-list">
        {jobs.map((job) => (
          <a className="job-item" href={job.link} target="_blank" rel="noreferrer" key={job.link || job.title}>
            <strong>{job.title}</strong>
            <span>{job.organization} - {job.location}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
