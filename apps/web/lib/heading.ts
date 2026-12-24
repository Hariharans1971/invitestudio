"use client";
import {useState,useEffect} from "react";
import {editCard} from "./wording";
import type {InvitationContent} from "./api";

// A tab-bound preview is separate from local and cloud drafts. No personal data in URLs.
const key="is-palace-heading";
export const inTamil=(value:string)=>/[\u0b80-\u0bff]/u.test(value);
export function readHeading(){
  try{return sessionStorage.getItem(key)?.slice(0,70)??""}catch{return ""}
}
export function useHeading(){
  const [value,set]=useState("");
  const [error,warn]=useState(false);
  useEffect(()=>{set(readHeading())},[]);
  function remember(text:string){
    set(text);warn(false);
    try{
      if(text.trim())sessionStorage.setItem(key,text.trim());
      else sessionStorage.removeItem(key);
    }catch{warn(true)}
  }
  return {value,remember,error};
}
export function applyHeading(card:InvitationContent,text:string){
  const ta=inTamil(text);
  return editCard(card,{names:ta?{en:"",ta:text}:{en:text,ta:""},languages:[ta?"ta":"en"]});
}
export const carry=(heading:string)=>heading.trim()?"&heading=1":"";
