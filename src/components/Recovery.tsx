import { Component, type ReactNode } from "react";

type Props = { children: ReactNode; close?: () => void };
export default class Recovery extends Component<Props, {failed:boolean}> {
  state = {failed:false};
  static getDerivedStateFromError(){return {failed:true}}
  render(){
    if(!this.state.failed)return this.props.children;
    const close=this.props.close;
    return <div role="alert" style={{position:"fixed",inset:0,zIndex:99999,display:"grid",placeItems:"center",background:"#fcfbf6",color:"#17372f"}}>
      <div style={{maxWidth:480,padding:24}}>
        <h2>{close?"Không mở được phần này":"Không mở được màn hình học"}</h2>
        <p>{close?"Bạn có thể trở về bài đang học.":"Thử tải lại ứng dụng. Nếu lỗi lặp lại, hãy kiểm tra thư mục cài đặt."}</p>
        <button className="btn primary" onClick={close??(()=>window.location.reload())}>{close?"Trở về bài học":"Tải lại"}</button>
      </div>
    </div>;
  }
}
