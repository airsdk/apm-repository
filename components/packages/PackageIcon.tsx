
import styles from './PackageIcon.module.css'

export default function PackageIcon({type} : {type:string}) {
    if (type == "ane") return <img className={styles.icon} src="/images/icon-ane.png" alt="ane" />
    else if (type == "swc") return <img className={styles.icon} src="/images/icon-swc.png" alt="swc" />
    else if (type == "template") return <img className={styles.icon} src="/images/icon-template.svg" alt="template" />
    else return <img className={styles.icon} src="/images/icon-swc.png" alt={type} />

    // <i className="fa fa-archive" aria-hidden="true"></i> 
}